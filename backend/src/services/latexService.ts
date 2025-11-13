import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { ApiError } from '../utils/apiError';

const execAsync = promisify(exec);

interface CompileResult {
  pdfBuffer: Buffer;
  tempDir: string;
}

interface PdflatexCheckResult {
  available: boolean;
  path?: string;
}

const WINDOWS_PDFLATEX_PATHS = [
  'C:\\Program Files\\MiKTeX\\miktex\\bin\\x64\\pdflatex.exe',
  'C:\\Program Files (x86)\\MiKTeX\\miktex\\bin\\x64\\pdflatex.exe',
  'C:\\Program Files\\MiKTeX\\miktex\\bin\\pdflatex.exe',
  'C:\\Program Files (x86)\\MiKTeX\\miktex\\bin\\pdflatex.exe',
  path.join(process.env.USERPROFILE || '', 'AppData', 'Local', 'Programs', 'MiKTeX', 'miktex', 'bin', 'x64', 'pdflatex.exe'),
  path.join(process.env.USERPROFILE || '', 'AppData', 'Local', 'Programs', 'MiKTeX', 'miktex', 'bin', 'pdflatex.exe'),
  'C:\\texlive\\2024\\bin\\windows\\pdflatex.exe',
  'C:\\texlive\\2023\\bin\\windows\\pdflatex.exe',
];

const findPdflatexOnWindows = (): string | null => {
  return WINDOWS_PDFLATEX_PATHS.find(p => fs.existsSync(p)) || null;
};

const checkPdflatexAvailable = async (): Promise<PdflatexCheckResult> => {
  try {
    await execAsync('pdflatex --version', { timeout: 5000 });
    return { available: true };
  } catch {
    if (process.platform === 'win32') {
      const pdflatexPath = findPdflatexOnWindows();
      if (pdflatexPath) {
        try {
          await execAsync(`"${pdflatexPath}" --version`, { timeout: 5000 });
          return { available: true, path: pdflatexPath };
        } catch {
          // Executable exists but doesn't work
        }
      }
    }
    return { available: false };
  }
};

const getInstallationInstructions = (): string => {
  const instructions: Record<string, string> = {
    win32: 'Please install MiKTeX (https://miktex.org/download) or TeX Live (https://www.tug.org/texlive/). After installation, ensure pdflatex is in your system PATH and restart the server.',
    darwin: 'Please install MacTeX (https://www.tug.org/mactex/) or use Homebrew: brew install --cask mactex. After installation, ensure pdflatex is in your PATH.',
  };
  return instructions[process.platform] || 'Please install TeX Live: sudo apt-get install texlive-full (Ubuntu/Debian) or sudo yum install texlive-scheme-full (RHEL/CentOS). After installation, ensure pdflatex is in your PATH.';
};

/**
 * Extract LaTeX error message from log file
 */
const extractLaTeXError = (logContent: string): string => {
  const lines = logContent.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (line.startsWith('!')) {
      const errorMsg = line.substring(1).trim();
      let context = '';
      
      for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
        const nextLine = lines[j].trim();
        if (nextLine.startsWith('l.') || nextLine.startsWith('<')) {
          context = nextLine;
          break;
        }
      }
      
      return errorMsg + (context ? ` (at ${context})` : '');
    }
    
    if (line.includes('Fatal error') && !line.includes('(C:\\')) {
      return line;
    }
  }
  
  return '';
};

/**
 * Extract LaTeX error from stderr/stdout output
 */
const extractErrorFromOutput = (stderr: string, stdout: string): string => {
  const fullOutput = (stderr + '\n' + stdout).substring(0, 5000);
  const lines = fullOutput.split('\n').filter(line => {
    const trimmed = line.trim();
    return !trimmed.startsWith('(C:\\') && 
           !trimmed.startsWith('(C:/') && 
           !trimmed.match(/^\(.*\.sty\)$/) &&
           !trimmed.includes('This is pdfTeX') &&
           !trimmed.includes('MiKTeX') &&
           trimmed.length > 0;
  });
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('!') || 
        (trimmed.includes('Fatal error') && !trimmed.includes('(C:\\')) ||
        trimmed.includes('Undefined control sequence')) {
      return trimmed.startsWith('!') ? trimmed.substring(1).trim() : trimmed;
    }
  }
  
  const meaningfulLines = lines
    .filter(l => !l.includes('entering extended mode') && !l.includes('restricted'))
    .slice(-3);
  
  return meaningfulLines.length > 0 ? meaningfulLines.join(' ').substring(0, 300) : '';
};

/**
 * Compile LaTeX code to PDF buffer
 */
export const compileLaTeXToPDF = async (latexContent: string, outputDir: string): Promise<CompileResult> => {
  const checkResult = await checkPdflatexAvailable();
  if (!checkResult.available) {
    throw ApiError.internal(
      `pdflatex is not installed or not in your system PATH. ${getInstallationInstructions()} IMPORTANT: After installing MiKTeX, you must restart your backend server.`
    );
  }

  const pdflatexCommand = checkResult.path || 'pdflatex';
  const tempDir = path.join(outputDir, `resume_${Date.now()}_${Math.random().toString(36).substring(7)}`);
  const texFile = path.join(tempDir, 'resume.tex');
  const pdfFile = path.join(tempDir, 'resume.pdf');

  fs.mkdirSync(tempDir, { recursive: true });

  try {
    fs.writeFileSync(texFile, latexContent, 'utf8');

    const command = process.platform === 'win32' && checkResult.path
      ? `"${pdflatexCommand}" -interaction=nonstopmode "resume.tex"`
      : `${pdflatexCommand} -interaction=nonstopmode "resume.tex"`;

    const execOptions = {
      cwd: tempDir,
      timeout: 60000,
      maxBuffer: 10 * 1024 * 1024,
    };

    try {
      // Run pdflatex twice to resolve cross-references
      await execAsync(command, execOptions);
      await execAsync(command, execOptions);
    } catch (error: any) {
      const errorMessage = error.message || '';
      const errorStderr = error.stderr || '';
      const isCommandNotFound = 
        errorMessage.includes('is not recognized') ||
        errorMessage.includes('command not found') ||
        errorStderr.includes('is not recognized') ||
        errorStderr.includes('command not found');

      if (isCommandNotFound) {
        throw ApiError.internal(`pdflatex is not installed or not in your system PATH. ${getInstallationInstructions()}`);
      }

      if (!fs.existsSync(pdfFile)) {
        const logFile = path.join(tempDir, 'resume.log');
        let latexError = '';
        
        if (fs.existsSync(logFile)) {
          try {
            const logContent = fs.readFileSync(logFile, 'utf8');
            latexError = extractLaTeXError(logContent);
          } catch {
            // Failed to read log file
          }
        }
        
        if (!latexError) {
          latexError = extractErrorFromOutput(errorStderr, error.stdout || '');
        }

        throw ApiError.internal(
          `LaTeX compilation failed. ${latexError || 'Please check your LaTeX syntax.'}`
        );
      }
    }

    await new Promise(resolve => setTimeout(resolve, 300));

    if (!fs.existsSync(pdfFile)) {
      const files = fs.readdirSync(tempDir);
      throw ApiError.internal(`PDF file was not generated. Files in directory: ${files.join(', ')}`);
    }

    const pdfBuffer = fs.readFileSync(pdfFile);
    if (!pdfBuffer || pdfBuffer.length === 0) {
      throw ApiError.internal('PDF file is empty');
    }

    return { pdfBuffer, tempDir };
  } catch (error: any) {
    // Cleanup temp directory on error
    if (fs.existsSync(tempDir)) {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch (cleanupError) {
        console.error('Error cleaning up temp directory:', cleanupError);
      }
    }
    
    // Re-throw ApiError as-is
    if (error instanceof ApiError) {
      throw error;
    }
    
    // Wrap other errors
    throw ApiError.internal(`Failed to compile LaTeX to PDF: ${error.message || 'Unknown error'}`);
  }
};

/**
 * Clean up temporary directory
 */
export const cleanupTempDir = (tempDir: string): void => {
  if (tempDir && fs.existsSync(tempDir)) {
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch (err) {
      console.error('Error cleaning up temp directory:', err);
    }
  }
};

