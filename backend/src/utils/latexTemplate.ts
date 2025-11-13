import { IUser } from '../types';

/**
 * Generates LaTeX resume template with user data
 */
export function generateLaTeXTemplate(userData: IUser): string {
  const {
    name = '',
    address = '',
    email = '',
    linkedin = '',
    github = '',
    summary = '',
    technicalSkills = [],
    workHistory = [],
    educationHistory = [],
    certifications = [],
  } = userData;

  // Format date for LaTeX
  const formatDate = (date: Date | null | undefined): string => {
    if (!date) return '';
    const d = new Date(date);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getMonth()]} ${d.getFullYear()}`;
  };

  // Format date range
  const formatDateRange = (startDate: Date, endDate?: Date | null): string => {
    const start = formatDate(startDate);
    const end = endDate ? formatDate(endDate) : 'Present';
    return `${start} – ${end}`;
  };

  // Escape LaTeX special characters
  const escapeLaTeX = (text: string | null | undefined): string => {
    if (!text) return '';
    return text
      .replace(/\\/g, '\\textbackslash{}')
      .replace(/{/g, '\\{')
      .replace(/}/g, '\\}')
      .replace(/\$/g, '\\$')
      .replace(/#/g, '\\#')
      .replace(/&/g, '\\&')
      .replace(/%/g, '\\%')
      .replace(/\^/g, '\\textasciicircum{}')
      .replace(/_/g, '\\_')
      .replace(/~/g, '\\textasciitilde{}');
  };

  // Generate contact links
  let contactLinks = '';
  if (email) {
    contactLinks += `\\href{mailto:${email}}{\\raisebox{-0.2\\height}\\faEnvelope\\  \\underline{${email}}}`;
  }
  if (linkedin) {
    const linkedinUrl = linkedin.startsWith('http') ? linkedin : `https://${linkedin}`;
    contactLinks += `  \\href{${linkedinUrl}}{\\raisebox{-0.2\\height}\\faLinkedin\\ \\underline{${linkedinUrl.replace('https://', '')}}}`;
  }
  if (github) {
    const githubUrl = github.startsWith('http') ? github : `https://${github}`;
    contactLinks += `  ~  \\href{${githubUrl}}{\\raisebox{-0.2\\height}\\faGithub\\ \\underline{${githubUrl.replace('https://', '')}}}`;
  }

  // Generate work history
  let workHistorySection = '';
  workHistory?.forEach((work) => {
    const dateRange = formatDateRange(work.startDate, work.endDate);
    workHistorySection += `    \\resumeSubheading\n`;
    workHistorySection += `      {${escapeLaTeX(work.company)}}{${dateRange}}\n`;
    workHistorySection += `      {${escapeLaTeX(work.position)}}{${escapeLaTeX(work.location || '')}}\n`;
    if (work.achievements && work.achievements.length > 0) {
      workHistorySection += `      \\resumeItemListStart\n`;
      work.achievements.forEach((achievement) => {
        workHistorySection += `        \\resumeItem{${escapeLaTeX(achievement)}}\n`;
      });
      workHistorySection += `      \\resumeItemListEnd\n`;
    }
  });

  // Generate education history
  let educationSection = '';
  educationHistory?.forEach((edu) => {
    const dateRange = formatDateRange(edu.startDate, edu.endDate);
    educationSection += `    \\resumeSubheading\n`;
    educationSection += `      {${escapeLaTeX(edu.institution)}}{${dateRange}}\n`;
    educationSection += `      {${escapeLaTeX(edu.degree)}${edu.field ? ' in ' + escapeLaTeX(edu.field) : ''}}{${escapeLaTeX(edu.location || '')}}\n`;
  });

  // Generate technical skills
  let skillsSection = '';
  if (technicalSkills && technicalSkills.length > 0) {
    const skillsText = technicalSkills.join(', ');
    skillsSection = `\\textbf{Technical Skills}{: ${escapeLaTeX(skillsText)}}`;
  }

  // Generate certifications
  let certificationsSection = '';
  if (certifications && certifications.length > 0) {
    certificationsSection = ` \\begin{multicols}{3}\n`;
    certificationsSection += `            \\begin{itemize}[itemsep=-5pt, parsep=3pt]\n`;
    certifications.forEach((cert) => {
      const certDate = cert.date ? formatDate(cert.date) : '';
      certificationsSection += `                \\item ${escapeLaTeX(cert.name)}${cert.issuer ? ' - ' + escapeLaTeX(cert.issuer) : ''}${certDate ? ': ' + certDate : ''}\n`;
    });
    certificationsSection += `            \\end{itemize}\n`;
    certificationsSection += `     \\end{multicols}\n`;
    certificationsSection += `        \\vspace*{2.0\\multicolsep}\n`;
  }

  const latexTemplate = `%-------------------------
% Resume in Latex
% License : MIT
%------------------------

\\documentclass[letterpaper,11pt]{article}

\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\usepackage{fontawesome5}
\\usepackage{multicol}
\\setlength{\\multicolsep}{-3.0pt}
\\setlength{\\columnsep}{-1pt}
\\input{glyphtounicode}

\\pagestyle{fancy}
\\fancyhf{} % clear all header and footer fields
\\fancyfoot{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}

% Adjust margins
\\addtolength{\\oddsidemargin}{-0.6in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1.19in}
\\addtolength{\\topmargin}{-.7in}
\\addtolength{\\textheight}{1.4in}

\\urlstyle{same}

\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

% Sections formatting
\\titleformat{\\section}{
  \\vspace{-4pt}\\scshape\\raggedright\\large\\bfseries
}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]

% Ensure that generate pdf is machine readable/ATS parsable
\\pdfgentounicode=1

%-------------------------
% Custom commands
\\newcommand{\\resumeItem}[1]{
  \\item\\small{
    {#1 \\vspace{-2pt}}
  }
}

\\newcommand{\\classesList}[4]{
    \\item\\small{
        {#1 #2 #3 #4 \\vspace{-2pt}}
  }
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
    \\begin{tabular*}{1.0\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
      \\textbf{#1} & \\textbf{\\small #2} \\\\
      \\textit{\\small#3} & \\textit{\\small #4} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubSubheading}[2]{
    \\item
    \\begin{tabular*}{0.97\\textwidth}{l@{\\extracolsep{\\fill}}r}
      \\textit{\\small#1} & \\textit{\\small #2} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
    \\item
    \\begin{tabular*}{1.001\\textwidth}{l@{\\extracolsep{\\fill}}r}
      \\small#1 & \\textbf{\\small #2}\\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubItem}[1]{\\resumeItem{#1}\\vspace{-4pt}}

\\renewcommand\\labelitemi{$\\vcenter{\\hbox{\\tiny$\\bullet$}}$}
\\renewcommand\\labelitemii{$\\vcenter{\\hbox{\\tiny$\\bullet$}}$}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.0in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

%-------------------------------------------
%%%%%%  RESUME STARTS HERE  %%%%%%%%%%%%%%%%%%%%%%%%%%%%

\\begin{document}

%----------HEADING----------
\\begin{center}
    {\\Huge \\scshape ${escapeLaTeX(name)}} \\\\ \\vspace{1pt}
    ${escapeLaTeX(address)}\\\\ \\vspace{1pt}
    \\small \\raisebox{-0.1\\height}\\ 
    ${contactLinks}
    \\vspace{-8pt}
\\end{center}

${summary ? `%-----------SUMMARY-----------
\\section{Summary}
${escapeLaTeX(summary)}

` : ''}${educationHistory && educationHistory.length > 0 ? `%-----------EDUCATION-----------
\\section{Education}
  \\resumeSubHeadingListStart
${educationSection}  \\resumeSubHeadingListEnd

` : ''}${technicalSkills && technicalSkills.length > 0 ? `%-----------PROGRAMMING SKILLS-----------
\\section{Technical Skills}
 \\begin{itemize}[leftmargin=0.15in, label={}]
    \\small{\\item{
     ${skillsSection} \\\\
     }}
 \\end{itemize}
 \\vspace{-16pt}

` : ''}${workHistory && workHistory.length > 0 ? `%-----------EXPERIENCE-----------
\\section{Experience}
  \\resumeSubHeadingListStart

${workHistorySection}  \\resumeSubHeadingListEnd
\\vspace{-16pt}

` : ''}${certifications && certifications.length > 0 ? `%------RELEVANT COURSEWORK-------
\\section{AWARDS \\& CERTIFICATIONS   }
${certificationsSection}
` : ''}
\\end{document}`;

  return latexTemplate;
}

