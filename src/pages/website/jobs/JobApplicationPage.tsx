import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Upload, CheckCircle, Loader2, Briefcase } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { z } from 'zod';

const applicationSchema = z.object({
  first_name: z.string().trim().min(1, 'First name is required').max(100),
  last_name: z.string().trim().min(1, 'Last name is required').max(100),
  email: z.string().trim().email('Valid email is required').max(255),
  phone: z.string().trim().min(1, 'Phone number is required').max(30),
  linkedin_url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  portfolio_url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  cover_letter: z.string().trim().min(50, 'Please write at least 50 characters').max(5000),
  current_company: z.string().optional(),
  experience_years: z.number().min(0).max(50).optional(),
});

type ApplicationForm = z.infer<typeof applicationSchema>;

const JobApplicationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<{ id: string; job_title: string; company: string; location: string; workspace_id: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [applicationId, setApplicationId] = useState<string>('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState<ApplicationForm>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    linkedin_url: '',
    portfolio_url: '',
    cover_letter: '',
    current_company: '',
    experience_years: undefined,
  });

  useEffect(() => {
    const fetchJob = async () => {
      if (!id) return;
      const { data } = await supabase
        .from('recruitment_job_postings')
        .select('id, job_title, company, location, workspace_id')
        .eq('id', id)
        .eq('status', 'published')
        .single();
      setJob(data);
      setLoading(false);
    };
    fetchJob();
  }, [id]);

  const updateField = (field: keyof ApplicationForm, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Resume must be under 10MB');
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['pdf', 'doc', 'docx'].includes(ext || '')) {
      toast.error('Only PDF, DOC, or DOCX files are accepted');
      return;
    }
    setResumeFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = applicationSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        const field = issue.path[0] as string;
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (!resumeFile) {
      toast.error('Please upload your CV/Resume');
      return;
    }

    if (!job) return;
    setSubmitting(true);

    try {
      // 1. Upload resume
      const fileExt = resumeFile.name.split('.').pop();
      const filePath = `${Date.now()}_${form.first_name}_${form.last_name}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('resumes')
        .upload(filePath, resumeFile);
      if (uploadError) throw new Error(`Resume upload failed: ${uploadError.message}`);

      const resumeUrl = `resumes/${filePath}`;

      // 2. Create candidate record
      const { data: candidate, error: candidateError } = await supabase
        .from('recruitment_candidates')
        .insert({
          workspace_id: job.workspace_id,
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          linkedin_url: form.linkedin_url || null,
          portfolio_url: form.portfolio_url || null,
          current_company: form.current_company || null,
          experience_years: form.experience_years ?? null,
          resume_url: resumeUrl,
          cover_letter_url: null,
          source: 'careers_page',
          source_details: `Applied via careers page for: ${job.job_title}`,
          status: 'new',
          location: '',
        })
        .select('id')
        .single();
      if (candidateError) throw new Error(`Candidate creation failed: ${candidateError.message}`);

      // 3. Create application record
      const { data: application, error: appError } = await supabase
        .from('recruitment_applications')
        .insert({
          workspace_id: job.workspace_id,
          job_posting_id: job.id,
          candidate_id: candidate.id,
          current_stage: 'application_review',
          status: 'applied',
          recruiter_notes: form.cover_letter,
        })
        .select('id')
        .single();
      if (appError) throw new Error(`Application submission failed: ${appError.message}`);

      setApplicationId(application.id);
      setSubmitted(true);
      toast.success('Application submitted successfully!');
    } catch (err: any) {
      console.error('Application error:', err);
      toast.error(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <h1 className="text-2xl font-bold text-foreground">Job Not Found</h1>
        <p className="text-muted-foreground">This position may have been filled or removed.</p>
        <Link to="/learn/jobs">
          <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs</Button>
        </Link>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Helmet>
          <title>Application Submitted | {job.company}</title>
        </Helmet>
        <div className="max-w-2xl mx-auto px-4 py-16">
          <Card className="text-center">
            <CardContent className="pt-12 pb-12 space-y-6">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">Application Submitted!</h1>
              <p className="text-muted-foreground max-w-md mx-auto">
                Thank you for applying for <strong>{job.job_title}</strong> at {job.company}. 
                We'll review your application and get back to you soon.
              </p>
              <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground">
                <p>Application Reference: <code className="font-mono text-foreground">{applicationId.slice(0, 8).toUpperCase()}</code></p>
                <p className="mt-1">A confirmation has been noted for: {form.email}</p>
              </div>
              <Separator />
              <div className="text-sm text-muted-foreground space-y-2">
                <p className="font-medium text-foreground">What happens next?</p>
                <p>1. Our team will review your CV and cover note</p>
                <p>2. Shortlisted candidates will be contacted within 5–7 business days</p>
                <p>3. Initial interview will be scheduled via email</p>
              </div>
              <Link to="/learn/jobs">
                <Button variant="outline" className="mt-4">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Browse More Positions
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Apply: {job.job_title} | {job.company}</title>
        <meta name="description" content={`Apply for ${job.job_title} at ${job.company} in ${job.location}`} />
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link to={`/learn/jobs/${id}`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="mr-1 h-4 w-4" /> Back to Job Details
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Briefcase className="h-4 w-4" />
            <span>{job.company}</span>
            <span>•</span>
            <span>{job.location}</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">{job.job_title}</h1>
          <p className="text-muted-foreground mt-1">Complete the form below to submit your application.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-lg">Personal Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="first_name">First Name *</Label>
                  <Input id="first_name" value={form.first_name} onChange={e => updateField('first_name', e.target.value)} />
                  {errors.first_name && <p className="text-sm text-destructive mt-1">{errors.first_name}</p>}
                </div>
                <div>
                  <Label htmlFor="last_name">Last Name *</Label>
                  <Input id="last_name" value={form.last_name} onChange={e => updateField('last_name', e.target.value)} />
                  {errors.last_name && <p className="text-sm text-destructive mt-1">{errors.last_name}</p>}
                </div>
              </div>
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input id="email" type="email" value={form.email} onChange={e => updateField('email', e.target.value)} />
                {errors.email && <p className="text-sm text-destructive mt-1">{errors.email}</p>}
              </div>
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input id="phone" value={form.phone} onChange={e => updateField('phone', e.target.value)} placeholder="+234..." />
                {errors.phone && <p className="text-sm text-destructive mt-1">{errors.phone}</p>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">Professional Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="current_company">Current Company</Label>
                  <Input id="current_company" value={form.current_company} onChange={e => updateField('current_company', e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="experience_years">Years of Experience</Label>
                  <Input id="experience_years" type="number" min="0" max="50" value={form.experience_years ?? ''} onChange={e => updateField('experience_years', e.target.value ? parseInt(e.target.value) : undefined)} />
                </div>
              </div>
              <div>
                <Label htmlFor="linkedin_url">LinkedIn Profile URL</Label>
                <Input id="linkedin_url" value={form.linkedin_url} onChange={e => updateField('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/..." />
                {errors.linkedin_url && <p className="text-sm text-destructive mt-1">{errors.linkedin_url}</p>}
              </div>
              <div>
                <Label htmlFor="portfolio_url">Portfolio / Website URL</Label>
                <Input id="portfolio_url" value={form.portfolio_url} onChange={e => updateField('portfolio_url', e.target.value)} placeholder="https://..." />
                {errors.portfolio_url && <p className="text-sm text-destructive mt-1">{errors.portfolio_url}</p>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">CV / Resume *</CardTitle></CardHeader>
            <CardContent>
              <div className="border-2 border-dashed rounded-lg p-6 text-center border-border hover:border-primary/50 transition-colors">
                <input type="file" id="resume" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="hidden" />
                <label htmlFor="resume" className="cursor-pointer flex flex-col items-center gap-2">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  {resumeFile ? (
                    <span className="text-sm text-primary font-medium">{resumeFile.name}</span>
                  ) : (
                    <>
                      <span className="text-sm font-medium text-foreground">Click to upload your CV</span>
                      <span className="text-xs text-muted-foreground">PDF, DOC, or DOCX (max 10MB)</span>
                    </>
                  )}
                </label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Cover Note *</CardTitle>
              <p className="text-sm text-muted-foreground">
                👉 Why are you the right person to manage a Founder's office across multiple companies?
              </p>
            </CardHeader>
            <CardContent>
              <Textarea
                value={form.cover_letter}
                onChange={e => updateField('cover_letter', e.target.value)}
                rows={6}
                placeholder="Share your motivation, relevant experience, and an example of how you've managed complex tasks, schedules, or projects..."
                className="resize-y"
              />
              {errors.cover_letter && <p className="text-sm text-destructive mt-1">{errors.cover_letter}</p>}
              <p className="text-xs text-muted-foreground mt-2">{form.cover_letter.length}/5000 characters</p>
            </CardContent>
          </Card>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting Application...</>
            ) : (
              'Submit Application'
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            By submitting, you agree that your information will be used for recruitment purposes only.
          </p>
        </form>
      </div>
    </div>
  );
};

export default JobApplicationPage;
