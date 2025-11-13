import { IUser } from "../types";
import { sampleChat } from "./sample-chat";

const sampleResumeLaTeX = `%-------------------------
% Resume in Latex
% Author : Jake Gutierrez
% Based off of: https://github.com/sb2nov/resume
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
|}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]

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
    {\\Huge \\scshape Your Name} \\\\ \\vspace{1pt}
    Your Address\\\\ \\vspace{1pt}
    \\small \\raisebox{-0.1\\height}\\ 
    \\href{mailto:email@example.com}{\\raisebox{-0.2\\height}\\faEnvelope\\  \\underline{email@example.com}}  
    \\href{https://www.linkedin.com/in/yourprofile}{\\raisebox{-0.2\\height}\\faLinkedin\\ \\underline{linkedin.com/in/yourprofile}}  ~
    \\href{https://github.com/yourusername}{\\raisebox{-0.2\\height}\\faGithub\\ \\underline{github.com/yourusername}}
    \\vspace{-8pt}
\\end{center}

%-----------SUMMARY-----------
\\section{Summary}
Your professional summary here.

 %-----------EDUCATION-----------
\\section{Education}
  \\resumeSubHeadingListStart
    \\resumeSubheading
      {University Name}{Start Date – End Date}
      {Degree}{Location}
  \\resumeSubHeadingListEnd

%-----------PROGRAMMING SKILLS-----------
\\section{Technical Skills}
 \\begin{itemize}[leftmargin=0.15in, label={}]
    \\small{\\item{
     \\textbf{Skills Category}{: Skill1, Skill2, Skill3} \\\\
     }}
 \\end{itemize}
 \\vspace{-16pt}

%-----------EXPERIENCE-----------
\\section{Experience}
  \\resumeSubHeadingListStart
    \\resumeSubheading
      {Company Name}{Start Date - End Date}
      {Position Title}{Location}
      \\resumeItemListStart
        \\resumeItem{Achievement or responsibility description}
        \\resumeItem{Another achievement or responsibility}
      \\resumeItemListEnd
  \\resumeSubHeadingListEnd
\\vspace{-16pt}

\\end{document}`;

export const resumeTailoredPrompt = (jobDescription: string, user: IUser) => {
   const formatDate = (date: Date | null | undefined): string => {
      if (!date) return '';
      const d = new Date(date);
      return `${d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
   };

   let formattedData = `Name: ${user.name || 'Not provided'}\n`;
   formattedData += `Email: ${user.email}\n`;
   formattedData += `Address: ${user.address || 'Not provided'}\n`;
   if (user.linkedin) formattedData += `LinkedIn: ${user.linkedin}\n`;
   if (user.github) formattedData += `GitHub: ${user.github}\n\n`;

   formattedData += `Work History:\n`;
   user.workHistory?.forEach((work, index) => {
      formattedData += `${index + 1}. ${work.position} at ${work.company}\n`;
      formattedData += `   Location: ${work.location || 'Not specified'}\n`;
      formattedData += `   Period: ${formatDate(work.startDate)} - ${work.endDate ? formatDate(work.endDate) : 'Present'}\n`;
      formattedData += `\n`;
   });

   formattedData += `Education History:\n`;
   user.educationHistory?.forEach((edu, index) => {
      formattedData += `${index + 1}. ${edu.degree}${edu.field ? ' in ' + edu.field : ''}\n`;
      formattedData += `   Institution: ${edu.institution}\n`;
      formattedData += `   Location: ${edu.location || 'Not specified'}\n`;
      formattedData += `   Period: ${formatDate(edu.startDate)} - ${edu.endDate ? formatDate(edu.endDate) : 'Present'}\n\n`;
   });

   if (user.certifications && user.certifications.length > 0) {
      formattedData += `Certifications:\n`;
      user.certifications.forEach((cert, index) => {
         formattedData += `${index + 1}. ${cert.name}${cert.date ? ' (' + formatDate(cert.date) + ')' : ''}\n`;
      });
   }

   return `You are a professional resume writer and LaTeX expert. Your task is to generate a COMPILABLE LaTeX resume based on the user's profile and a job description.
        
    Job Description:
    ${jobDescription}

    User Data Formatted:
    ${formattedData}
    
    Sample Resume LaTeX Template:
    ${sampleResumeLaTeX}
    
    CRITICAL LaTeX Syntax Rules (MUST FOLLOW):
    1. ESCAPE ALL SPECIAL CHARACTERS:
       - & → \\&
       - % → \\%
       - $ → \\$
       - # → \\#
       - _ → \\_
       - ^ → \\^{} or \\textasciicircum{}
       - { → \\{
       - } → \\}
       - ~ → \\textasciitilde{} or \\~{} 
       - \ → \\textbackslash{}
       - < → \\textless{}
       - > → \\textgreater{}
    
    2. URL and Email Handling:
       - Use \\href{URL}{text} for links
       - Escape special characters in URLs: use \\% for %, \\# for #, etc.
       - Email addresses: escape @ as @ (already in template)
    
    3. Text Content Rules:
       - All user-provided text must have special characters escaped
       - Company names, job titles, descriptions: escape &, %, $, #, _, {, }
       - Dates: use proper formatting, escape any special characters
       - Use \\text{} command for text that might contain special characters
    
    4. Command Structure:
       - Every \\begin{} must have a matching \\end{}
       - Every { must have a matching }
       - Commands must be properly closed
       - No unmatched braces or brackets
    
    5. Template Structure:
       - MUST include the exact preamble from the sample template
       - MUST use the custom commands defined in the template (\\resumeItem, \\resumeSubheading, etc.)
       - MUST follow the exact section structure
       - MUST end with \\end{document}
    
    6. Content Requirements:
       - Use the user's actual profile data (name, address, email, LinkedIn, GitHub, work history, education, certifications)
       - Tailor content to match the job description
       - Generate a professional summary based on the job requirements
       - Extract and list relevant technical skills from work history and job description
       - Reorder experiences to highlight most relevant ones first
    
    7. Output Format:
       - Return ONLY valid LaTeX code
       - NO markdown code blocks (no triple backticks with latex or plain triple backticks)
       - NO explanations or comments outside the LaTeX code
       - The code must be ready to compile with pdflatex
    
    VERIFICATION CHECKLIST before returning:
    ✓ All special characters (&, %, $, #, _, ^, {, }, ~, \\) are escaped
    ✓ All \\begin{} commands have matching \\end{}
    ✓ All braces { } are matched
    ✓ All URLs use \\href{} properly
    ✓ Template structure matches the sample exactly
    ✓ Code starts with \\documentclass and ends with \\end{document}
    ✓ No markdown formatting in the output
    
    Generate the complete, compilable LaTeX resume code now:`;
}

export const resumeTailoredSystemPrompt = () => `You are a LaTeX expert and professional resume writer. Your ONLY job is to generate syntactically correct, compilable LaTeX code.

          CRITICAL RULES:
          - ALWAYS escape special LaTeX characters: &, %, $, #, _, ^, {, }, ~, \\
          - NEVER include markdown code blocks (no triple backticks)
          - ALWAYS ensure all commands are properly closed
          - ALWAYS match all braces and brackets
          - ALWAYS return ONLY raw LaTeX code, nothing else
          - The code MUST compile with pdflatex without errors

          If you include any explanations or markdown, the compilation will fail. Return ONLY the LaTeX code.`

export const chatRefinementSystemPrompt = `You are a professional communications coach. Rewrite user messages to sound concise, clear, and professionally friendly while preserving intent. Score how closely the draft aligns with polished American business English.`

export const chatRefinementPrompt = (draft: string) => {
   return `
      I need help polishing a chat message for a professional setting.

      Sample message from a native American professional that captures the desired tone:
      """
      ${sampleChat}
      """

      Here is the user draft that needs refinement:
      """
      ${draft}
      """

      Please produce a JSON response with the following structure:
      {
        "polishedChat": "string",
        "issues": ["list of key issues you noticed in the draft"],
        "tips": ["list of specific, actionable suggestions to improve their English"],
        "matchScore": number
      }

      Rules:
      - Keep the polished chat within 4 sentences.
      - Preserve the original intent and key details from the draft.
      - Recommendations must be brief, direct, and helpful.
      - "matchScore" must be an integer between 0 and 100 showing how close the original draft sounded to polished American business English (higher means closer).
      - Do not include any explanations outside of the JSON object.`
}