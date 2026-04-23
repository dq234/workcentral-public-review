
import * as pdfjsLib from 'pdfjs-dist';
import Tesseract from 'tesseract.js';
import Papa from 'papaparse';

// Set the worker source for PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export interface ParsedResumeData {
  name?: string;
  experience?: string[];
  education?: string[];
  skills?: string[];
  keywords?: string[];
  contact?: {
    email?: string;
    phone?: string;
    address?: string;
  };
}

export class ResumeParser {
  async parseResume(file: File): Promise<ParsedResumeData> {
    try {
      const fileType = file.type;
      let text = '';

      if (fileType === 'application/pdf') {
        text = await this.extractTextFromPDF(file);
      } else if (fileType.includes('text') || file.name.endsWith('.txt')) {
        text = await this.extractTextFromFile(file);
      } else if (fileType.includes('image')) {
        text = await this.extractTextFromImage(file);
      } else {
        throw new Error('Unsupported file type');
      }

      return this.parseTextToStructuredData(text);
    } catch (error) {
      console.error('Error parsing resume:', error);
      throw error;
    }
  }

  private async extractTextFromPDF(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      fullText += pageText + '\n';
    }

    return fullText;
  }

  private async extractTextFromFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  private async extractTextFromImage(file: File): Promise<string> {
    const { data: { text } } = await Tesseract.recognize(file, 'eng');
    return text;
  }

  private parseTextToStructuredData(text: string): ParsedResumeData {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);
    
    // Extract email
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const emails = text.match(emailRegex);
    
    // Extract phone
    const phoneRegex = /(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g;
    const phones = text.match(phoneRegex);
    
    // Extract name (assuming first line or line with common name indicators)
    let name = '';
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const line = lines[i];
      if (line.length < 50 && /^[A-Za-z\s.]+$/.test(line) && !line.includes('@')) {
        name = line;
        break;
      }
    }
    
    // Extract skills (common technical skills)
    const skillKeywords = [
      'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'SQL',
      'HTML', 'CSS', 'Angular', 'Vue', 'PHP', 'C++', 'C#', 'Ruby', 'Go',
      'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'MongoDB', 'PostgreSQL',
      'Git', 'Agile', 'Scrum', 'REST', 'GraphQL', 'Machine Learning', 'AI'
    ];
    
    const skills = skillKeywords.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    );
    
    // Extract education keywords
    const educationKeywords = [
      'Bachelor', 'Master', 'PhD', 'University', 'College', 'Degree',
      'Computer Science', 'Engineering', 'Business', 'MBA', 'BSc', 'MSc'
    ];
    
    const education = lines.filter(line => 
      educationKeywords.some(keyword => 
        line.toLowerCase().includes(keyword.toLowerCase())
      )
    );
    
    // Extract experience (lines that might contain job titles or companies)
    const experienceKeywords = [
      'Engineer', 'Developer', 'Manager', 'Analyst', 'Specialist', 'Lead',
      'Senior', 'Junior', 'Consultant', 'Architect', 'Director', 'CEO', 'CTO'
    ];
    
    const experience = lines.filter(line => 
      experienceKeywords.some(keyword => 
        line.toLowerCase().includes(keyword.toLowerCase())
      )
    );

    return {
      name: name || undefined,
      contact: {
        email: emails?.[0] || undefined,
        phone: phones?.[0] || undefined,
      },
      skills: skills.length > 0 ? skills : undefined,
      education: education.length > 0 ? education : undefined,
      experience: experience.length > 0 ? experience : undefined,
      keywords: [...skills, ...educationKeywords.filter(k => 
        text.toLowerCase().includes(k.toLowerCase())
      )]
    };
  }

  async parseBulkResumes(files: File[]): Promise<Array<{ file: File; data: ParsedResumeData; error?: string }>> {
    const results = [];
    
    for (const file of files) {
      try {
        const data = await this.parseResume(file);
        results.push({ file, data });
      } catch (error) {
        results.push({ 
          file, 
          data: {} as ParsedResumeData, 
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
    
    return results;
  }
}
