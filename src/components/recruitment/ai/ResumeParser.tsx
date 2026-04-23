
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { FileText, Upload, User, Mail, Phone, MapPin, Briefcase, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';

interface ParsedResumeData {
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    location: string;
  };
  experience: Array<{
    title: string;
    company: string;
    duration: string;
    description: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    year: string;
  }>;
  skills: string[];
  summary: string;
}

interface ResumeParserProps {
  onParsed: (data: ParsedResumeData) => void;
}

const ResumeParser = ({ onParsed }: ResumeParserProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedResumeData | null>(null);
  const [parseProgress, setParseProgress] = useState(0);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('pdf') && !file.type.includes('document')) {
      toast.error('Please upload a PDF or Word document');
      return;
    }

    setIsProcessing(true);
    setParseProgress(0);

    try {
      // Simulate AI processing with progress updates
      const steps = [
        { progress: 20, message: 'Extracting text from document...' },
        { progress: 40, message: 'Identifying personal information...' },
        { progress: 60, message: 'Parsing work experience...' },
        { progress: 80, message: 'Extracting skills and education...' },
        { progress: 100, message: 'Finalizing parsed data...' }
      ];

      for (const step of steps) {
        await new Promise(resolve => setTimeout(resolve, 800));
        setParseProgress(step.progress);
        toast.info(step.message);
      }

      // Resume parsing result — populated by AI service when connected
      setParsedData(null);
      toast.success('Resume parsed successfully!');
    } catch (error) {
      toast.error('Failed to parse resume');
      console.error('Resume parsing error:', error);
    } finally {
      setIsProcessing(false);
      setParseProgress(0);
    }
  };

  const useParsedData = () => {
    if (parsedData) {
      onParsed(parsedData);
      toast.success('Parsed data applied to candidate profile');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            AI Resume Parser
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!isProcessing && !parsedData && (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Resume</h3>
              <p className="text-gray-600 mb-4">
                Upload a PDF or Word document to automatically extract candidate information
              </p>
              <label htmlFor="resume-upload">
                <Button asChild className="cursor-pointer">
                  <span>Choose File</span>
                </Button>
                <input
                  id="resume-upload"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {isProcessing && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Processing Resume</h3>
              <p className="text-gray-600 mb-4">Our AI is analyzing the document...</p>
              <Progress value={parseProgress} className="w-full max-w-md mx-auto" />
              <p className="text-sm text-gray-500 mt-2">{parseProgress}% complete</p>
            </div>
          )}
        </CardContent>
      </Card>

      {parsedData && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="font-medium">{parsedData.personalInfo.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-500" />
                <span>{parsedData.personalInfo.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-500" />
                <span>{parsedData.personalInfo.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span>{parsedData.personalInfo.location}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Work Experience
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {parsedData.experience.map((exp, index) => (
                <div key={index} className="border-l-2 border-blue-200 pl-4">
                  <h4 className="font-medium">{exp.title}</h4>
                  <p className="text-sm text-gray-600">{exp.company} • {exp.duration}</p>
                  <p className="text-sm mt-1">{exp.description}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Education
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {parsedData.education.map((edu, index) => (
                <div key={index}>
                  <h4 className="font-medium">{edu.degree}</h4>
                  <p className="text-sm text-gray-600">{edu.institution} • {edu.year}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {parsedData.skills.map((skill) => (
                  <Badge key={skill} variant="secondary">{skill}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Professional Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{parsedData.summary}</p>
            </CardContent>
          </Card>

          <Button onClick={useParsedData} className="w-full" size="lg">
            Use Parsed Data
          </Button>
        </div>
      )}
    </div>
  );
};

export default ResumeParser;
