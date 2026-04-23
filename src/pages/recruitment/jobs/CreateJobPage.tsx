
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Save, Eye, Wand2 } from 'lucide-react';
import { useRecruitmentAuth } from '@/hooks/recruitment/useRecruitmentAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import JobDescriptionGenerator from '@/components/recruitment/ai/JobDescriptionGenerator';
import CandidateMatching from '@/components/recruitment/ai/CandidateMatching';

const CreateJobPage = () => {
  const navigate = useNavigate();
  const { profile, organization } = useRecruitmentAuth();
  const [activeTab, setActiveTab] = useState('basic');
  const [saving, setSaving] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    location: '',
    job_type: 'full-time',
    salary_range: '',
    department: '',
    status: 'draft' as 'draft' | 'open'
  });

  const [skillsInput, setSkillsInput] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);

  const addSkill = () => {
    if (skillsInput.trim() && !requiredSkills.includes(skillsInput.trim())) {
      setRequiredSkills(prev => [...prev, skillsInput.trim()]);
      setSkillsInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setRequiredSkills(prev => prev.filter(s => s !== skill));
  };

  const handleSave = async (publishNow = false) => {
    if (!profile?.workspace_id || !organization?.id) {
      toast.error('Missing workspace or organization information');
      return;
    }

    if (!formData.title || !formData.description) {
      toast.error('Please fill in required fields');
      return;
    }

    setSaving(true);
    try {
      // Use canonical 'jobs' table with proper field mapping
      const jobData = {
        title: formData.title,
        description_md: formData.description,
        requirements: formData.requirements ? [formData.requirements] : [],
        location: formData.location,
        employment_type: formData.job_type,
        department: formData.department,
        status: publishNow ? 'open' : formData.status,
        tenant_id: organization.id,
        is_public: publishNow
      };

      if (jobId) {
        // Update existing job
        const { error } = await supabase
          .from('jobs')
          .update(jobData)
          .eq('id', jobId);

        if (error) throw error;
        toast.success(publishNow ? 'Job published successfully!' : 'Job updated successfully!');
      } else {
        // Create new job
        const { data, error } = await supabase
          .from('jobs')
          .insert(jobData)
          .select()
          .single();

        if (error) throw error;
        if (data) {
          setJobId(data.id);
          toast.success(publishNow ? 'Job created and published!' : 'Job created successfully!');
        }
      }

      if (publishNow) {
        navigate('/recruitment/jobs');
      } else {
        setActiveTab('matching');
      }
    } catch (error) {
      console.error('Error saving job:', error);
      toast.error('Failed to save job');
    } finally {
      setSaving(false);
    }
  };

  const handleGeneratedContent = (description: string, requirements: string) => {
    setFormData(prev => ({
      ...prev,
      description,
      requirements
    }));
    setActiveTab('basic');
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => navigate('/recruitment/jobs')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Jobs
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Create New Job Posting</h1>
          <p className="text-gray-600">Create and publish a new job opening</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Job Details</TabsTrigger>
          <TabsTrigger value="generator">
            <Wand2 className="h-4 w-4 mr-2" />
            AI Generator
          </TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="matching" disabled={!jobId}>
            AI Matching
          </TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Job Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g., Senior Frontend Developer"
                  />
                </div>
                <div>
                  <Label htmlFor="department">Department *</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                    placeholder="e.g., Engineering"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="e.g., Lagos, Nigeria"
                  />
                </div>
                <div>
                  <Label htmlFor="job_type">Job Type</Label>
                  <Select value={formData.job_type} onValueChange={(value) => setFormData(prev => ({ ...prev, job_type: value }))}>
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
                <div>
                  <Label htmlFor="salary_range">Salary Range</Label>
                  <Input
                    id="salary_range"
                    value={formData.salary_range}
                    onChange={(e) => setFormData(prev => ({ ...prev, salary_range: e.target.value }))}
                    placeholder="e.g., ₦200,000 - ₦350,000"
                  />
                </div>
              </div>

              <div>
                <Label>Required Skills</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    placeholder="Add a skill"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  />
                  <Button type="button" onClick={addSkill} variant="outline">
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {requiredSkills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="cursor-pointer" onClick={() => removeSkill(skill)}>
                      {skill} ×
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Job Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={8}
                  placeholder="Describe the role, responsibilities, and what makes this position exciting..."
                />
              </div>

              <div>
                <Label htmlFor="requirements">Requirements *</Label>
                <Textarea
                  id="requirements"
                  value={formData.requirements}
                  onChange={(e) => setFormData(prev => ({ ...prev, requirements: e.target.value }))}
                  rows={6}
                  placeholder="List the required qualifications, skills, and experience..."
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => handleSave(false)}
              disabled={saving}
              className="flex-1"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Draft'}
            </Button>
            <Button 
              onClick={() => handleSave(true)}
              disabled={saving}
              className="flex-1"
            >
              {saving ? 'Publishing...' : 'Save & Publish'}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="generator">
          <JobDescriptionGenerator 
            onGenerated={handleGeneratedContent}
            initialData={{
              jobTitle: formData.title,
              department: formData.department,
              skills: requiredSkills,
              location: formData.location,
              jobType: formData.job_type
            }}
          />
        </TabsContent>

        <TabsContent value="preview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Job Preview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold">{formData.title || 'Job Title'}</h2>
                <p className="text-lg text-gray-600">{organization?.name}</p>
              </div>
              
              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <span>📍 {formData.location || 'Location'}</span>
                <span>🏢 {formData.department || 'Department'}</span>
                <span>💼 {formData.job_type || 'Job Type'}</span>
                {formData.salary_range && <span>💰 {formData.salary_range}</span>}
              </div>

              {requiredSkills.length > 0 && (
                <div>
                  <h3 className="font-medium mb-2">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {requiredSkills.map((skill) => (
                      <Badge key={skill} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-medium mb-2">Job Description</h3>
                <div className="prose max-w-none">
                  <p className="whitespace-pre-wrap text-gray-700">
                    {formData.description || 'No description provided'}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Requirements</h3>
                <div className="prose max-w-none">
                  <p className="whitespace-pre-wrap text-gray-700">
                    {formData.requirements || 'No requirements listed'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="matching">
          {jobId && formData.title ? (
            <CandidateMatching 
              jobId={jobId}
              jobTitle={formData.title}
              requiredSkills={requiredSkills}
            />
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-600">Save the job first to access AI candidate matching.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CreateJobPage;
