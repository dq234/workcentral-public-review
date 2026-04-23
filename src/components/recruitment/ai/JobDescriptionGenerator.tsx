
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Wand2, Copy, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface GeneratorParams {
  jobTitle: string;
  department: string;
  experienceLevel: string;
  skills: string[];
  location: string;
  jobType: string;
}

interface JobDescriptionGeneratorProps {
  onGenerated: (description: string, requirements: string) => void;
  initialData?: Partial<GeneratorParams>;
}

const JobDescriptionGenerator = ({ onGenerated, initialData }: JobDescriptionGeneratorProps) => {
  const [params, setParams] = useState<GeneratorParams>({
    jobTitle: initialData?.jobTitle || '',
    department: initialData?.department || '',
    experienceLevel: initialData?.experienceLevel || 'mid',
    skills: initialData?.skills || [],
    location: initialData?.location || '',
    jobType: initialData?.jobType || 'full-time'
  });
  const [skillInput, setSkillInput] = useState('');
  const [generatedContent, setGeneratedContent] = useState<{
    description: string;
    requirements: string;
  } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const addSkill = () => {
    if (skillInput.trim() && !params.skills.includes(skillInput.trim())) {
      setParams(prev => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setParams(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  const generateJobDescription = async () => {
    if (!params.jobTitle || !params.department) {
      toast.error('Please fill in at least the job title and department');
      return;
    }

    setIsGenerating(true);
    try {
      // Simulate AI generation - in a real implementation, this would call an AI service
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const description = `We are seeking a talented ${params.jobTitle} to join our ${params.department} team. This ${params.jobType} position offers an exciting opportunity to work with cutting-edge technologies and contribute to innovative projects.

Key Responsibilities:
• Lead development initiatives and collaborate with cross-functional teams
• Design, develop, and maintain high-quality software solutions
• Participate in code reviews and ensure best practices
• Contribute to architectural decisions and technical documentation
• Mentor junior team members and share knowledge

What We Offer:
• Competitive salary and comprehensive benefits package
• Flexible work arrangements and ${params.location} location
• Professional development opportunities and career growth
• Dynamic work environment with talented colleagues
• Latest tools and technologies to support your work`;

      const requirements = `Required Qualifications:
• Bachelor's degree in Computer Science, Engineering, or related field
• ${params.experienceLevel === 'junior' ? '1-3' : params.experienceLevel === 'mid' ? '3-5' : '5+'} years of relevant experience
• Strong proficiency in ${params.skills.slice(0, 3).join(', ')}
• Experience with software development best practices
• Excellent problem-solving and communication skills

Preferred Qualifications:
• Experience with ${params.skills.slice(3).join(', ') || 'modern development frameworks'}
• Knowledge of cloud technologies and DevOps practices
• Experience in agile development methodologies
• Previous experience in ${params.department.toLowerCase()} domain
• Certification in relevant technologies

Technical Skills:
${params.skills.map(skill => `• ${skill}`).join('\n')}`;

      setGeneratedContent({ description, requirements });
      toast.success('Job description generated successfully!');
    } catch (error) {
      toast.error('Failed to generate job description');
    } finally {
      setIsGenerating(false);
    }
  };

  const useGenerated = () => {
    if (generatedContent) {
      onGenerated(generatedContent.description, generatedContent.requirements);
      toast.success('Job description applied to form');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="h-5 w-5" />
            AI Job Description Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="jobTitle">Job Title *</Label>
              <Input
                id="jobTitle"
                value={params.jobTitle}
                onChange={(e) => setParams(prev => ({ ...prev, jobTitle: e.target.value }))}
                placeholder="e.g., Senior Frontend Developer"
              />
            </div>
            <div>
              <Label htmlFor="department">Department *</Label>
              <Input
                id="department"
                value={params.department}
                onChange={(e) => setParams(prev => ({ ...prev, department: e.target.value }))}
                placeholder="e.g., Engineering"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="experienceLevel">Experience Level</Label>
              <Select value={params.experienceLevel} onValueChange={(value) => setParams(prev => ({ ...prev, experienceLevel: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="junior">Junior (1-3 years)</SelectItem>
                  <SelectItem value="mid">Mid-level (3-5 years)</SelectItem>
                  <SelectItem value="senior">Senior (5+ years)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={params.location}
                onChange={(e) => setParams(prev => ({ ...prev, location: e.target.value }))}
                placeholder="e.g., Lagos, Nigeria"
              />
            </div>
            <div>
              <Label htmlFor="jobType">Job Type</Label>
              <Select value={params.jobType} onValueChange={(value) => setParams(prev => ({ ...prev, jobType: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="remote">Remote</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Required Skills</Label>
            <div className="flex gap-2 mb-2">
              <Input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Add a skill"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              />
              <Button type="button" onClick={addSkill} variant="outline">
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {params.skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="cursor-pointer" onClick={() => removeSkill(skill)}>
                  {skill} ×
                </Badge>
              ))}
            </div>
          </div>

          <Button 
            onClick={generateJobDescription} 
            disabled={isGenerating || !params.jobTitle || !params.department}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4 mr-2" />
                Generate Job Description
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {generatedContent && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Generated Job Description</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(generatedContent.description)}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <Textarea
                value={generatedContent.description}
                onChange={(e) => setGeneratedContent(prev => prev ? { ...prev, description: e.target.value } : null)}
                rows={10}
                className="w-full"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Generated Requirements</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(generatedContent.requirements)}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <Textarea
                value={generatedContent.requirements}
                onChange={(e) => setGeneratedContent(prev => prev ? { ...prev, requirements: e.target.value } : null)}
                rows={10}
                className="w-full"
              />
            </CardContent>
          </Card>

          <Button onClick={useGenerated} className="w-full" size="lg">
            Use This Job Description
          </Button>
        </div>
      )}
    </div>
  );
};

export default JobDescriptionGenerator;
