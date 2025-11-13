import User from '../models/User';
import { compileLaTeXToPDF } from './latexService';
import { ApiError } from '../utils/apiError';
import { ResumePDFResult } from '../types';
import { resumeTailoredPrompt, resumeTailoredSystemPrompt } from '../data/prompt';
import { getOpenAIClient } from '../config/open-ai';
/**
 * Generate resume preview (LaTeX only) for user
 */
export const generateLaTeX = async (userId: string, jobDescription: string): Promise<string> => {
  // Validate job description
  if (!jobDescription || jobDescription.trim().length === 0) {
    throw ApiError.badRequest('Job description is required');
  }

  // Get user profile
  const userData = await User.findById(userId).select('-password');

  if (!userData) {
    throw ApiError.notFound('User not found');
  }

  if (!userData.profileCompleted) {
    const error = ApiError.badRequest('Please complete your profile before generating a resume');
    (error as any).profileCompleted = false;
    throw error;
  }

  // Generate tailored LaTeX code
  const openai = getOpenAIClient();
  const completion = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: resumeTailoredSystemPrompt(),
      },
      {
        role: 'user',
        content: resumeTailoredPrompt(jobDescription, userData),
      },
    ],
    temperature: 0.7,
    max_tokens: 4000,
  });

  let tailoredLaTeX = completion.choices[0].message.content?.trim() || '';
  if (!tailoredLaTeX) {
    throw ApiError.internal('OpenAI returned empty response');
  }

  // Clean up any markdown code blocks if present
  tailoredLaTeX = tailoredLaTeX.replace(/^```latex\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();

  return tailoredLaTeX;
};

/**
 * Generate resume PDF from LaTeX code
 */
export const generateResumePDF = async (latexContent: string, outputDir: string): Promise<ResumePDFResult> => {
  // Validate LaTeX content
  if (!latexContent || latexContent.trim().length === 0) {
    throw ApiError.badRequest('LaTeX content is required');
  }

  // Compile LaTeX to PDF
  const result = await compileLaTeXToPDF(latexContent, outputDir);

  return {
    pdfBuffer: result.pdfBuffer,
    tempDir: result.tempDir,
    latex: latexContent,
  };
};

