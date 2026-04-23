import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const JobDescriptionGenerator: React.FC = () => {
  const [jobTitle, setJobTitle] = useState('');
  const [jobType, setJobType] = useState('');
  const [generatedDescription, setGeneratedDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const generateDescription = async () => {
    setLoading(true);
    try {
      // Simulate API call to generate job description
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const generatedText = `
        Job Title: ${jobTitle}
        Job Type: ${jobType}
        
        We are looking for a passionate and skilled ${jobTitle} to join our team. 
        In this role, you will be responsible for [add responsibilities here]. 
        The ideal candidate should have [add qualifications here].
      `;
      
      setGeneratedDescription(generatedText);
      toast({
        title: "Description Generated",
        description: "Your job description has been generated successfully.",
      });
    } catch (error) {
      console.error("Error generating job description:", error);
      toast({
        title: "Error",
        description: "Failed to generate job description. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Job Description Generator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="job-title">Job Title</Label>
          <Input
            id="job-title"
            placeholder="Software Engineer"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="job-type">Job Type</Label>
          <Input
            id="job-type"
            placeholder="Full-time"
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
          />
        </div>
        <Button onClick={generateDescription} disabled={loading}>
          {loading ? "Generating..." : "Generate Description"}
        </Button>
        {generatedDescription && (
          <div>
            <Label>Generated Description</Label>
            <Textarea value={generatedDescription} readOnly className="mt-2" />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default JobDescriptionGenerator;
