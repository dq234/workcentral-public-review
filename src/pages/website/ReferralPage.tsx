import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, Gift, ArrowRight, CheckCircle, Briefcase, 
  Heart, Star, Loader2 
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { SITE_URL, ORGANIZATION_INFO } from '@/config/urls';

const ReferralPage: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    referrer_name: '',
    referrer_email: '',
    candidate_name: '',
    candidate_email: '',
    candidate_phone: '',
    job_title: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.referrer_name || !formData.referrer_email || !formData.candidate_name || !formData.candidate_email) {
      toast({ title: 'Missing fields', description: 'Please fill in all required fields.', variant: 'destructive' });
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase
        .from('job_referrals')
        .insert([{
          referrer_user_id: user?.id || null,
          referrer_name: formData.referrer_name,
          referrer_email: formData.referrer_email,
          candidate_name: formData.candidate_name,
          candidate_email: formData.candidate_email,
          candidate_phone: formData.candidate_phone || null,
          job_title: formData.job_title || null,
          notes: formData.notes || null,
          status: 'submitted',
        }]);

      if (error) throw error;
      setSubmitted(true);
      toast({ title: 'Referral Submitted!', description: 'Thank you for your referral. We\'ll be in touch.' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Refer a Candidate — WorkCentral Careers",
    "description": "Know someone great? Refer them for a job at WorkCentral partner companies and help build great teams.",
    "url": `${SITE_URL}/careers/refer`,
    "publisher": { "@type": "Organization", "name": ORGANIZATION_INFO.name, "url": ORGANIZATION_INFO.url }
  };

  return (
    <>
      <Helmet>
        <title>Refer a Candidate | WorkCentral Careers</title>
        <meta name="description" content="Know someone great? Refer them for a job opportunity through WorkCentral's referral program." />
        <link rel="canonical" href={`${SITE_URL}/careers/refer`} />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Hero */}
        <section className="py-20 bg-gradient-to-br from-primary/10 via-background to-secondary/5 px-4">
          <div className="container mx-auto max-w-3xl text-center">
            <Badge variant="outline" className="mb-4">
              <Gift className="mr-2 h-4 w-4" />
              Referral Program
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
              Know Someone Great?
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Refer talented professionals to open positions at WorkCentral partner companies. 
              Great hires start with great referrals.
            </p>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-12 border-b border-border/50">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-xl font-bold text-center mb-8">How It Works</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">1. Submit a Referral</h3>
                <p className="text-sm text-muted-foreground">Fill out the form with your details and your candidate's info</p>
              </div>
              <div className="text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Briefcase className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">2. We Review & Match</h3>
                <p className="text-sm text-muted-foreground">Our team reviews the referral and matches them to open roles</p>
              </div>
              <div className="text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Star className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">3. Everyone Wins</h3>
                <p className="text-sm text-muted-foreground">If hired, you'll be acknowledged for helping build a great team</p>
              </div>
            </div>
          </div>
        </section>

        {/* Referral Form */}
        <section className="py-12 px-4">
          <div className="container mx-auto max-w-2xl">
            {submitted ? (
              <Card className="text-center">
                <CardContent className="py-16">
                  <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold mb-2">Referral Submitted!</h2>
                  <p className="text-muted-foreground mb-6">
                    Thank you for your referral. Our team will review it and reach out to both you and your candidate.
                  </p>
                  <div className="flex justify-center gap-3">
                    <Button onClick={() => { setSubmitted(false); setFormData({ referrer_name: '', referrer_email: '', candidate_name: '', candidate_email: '', candidate_phone: '', job_title: '', notes: '' }); }}>
                      Submit Another
                    </Button>
                    <Button variant="outline" asChild>
                      <a href="/careers">Browse Jobs</a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Submit a Referral</CardTitle>
                  <p className="text-sm text-muted-foreground">Fields marked with * are required</p>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <h3 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">Your Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Your Name *</Label>
                          <Input value={formData.referrer_name} onChange={e => setFormData({ ...formData, referrer_name: e.target.value })} placeholder="Your full name" required />
                        </div>
                        <div>
                          <Label>Your Email *</Label>
                          <Input type="email" value={formData.referrer_email} onChange={e => setFormData({ ...formData, referrer_email: e.target.value })} placeholder="your@email.com" required />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">Candidate Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Candidate Name *</Label>
                          <Input value={formData.candidate_name} onChange={e => setFormData({ ...formData, candidate_name: e.target.value })} placeholder="Candidate's full name" required />
                        </div>
                        <div>
                          <Label>Candidate Email *</Label>
                          <Input type="email" value={formData.candidate_email} onChange={e => setFormData({ ...formData, candidate_email: e.target.value })} placeholder="candidate@email.com" required />
                        </div>
                        <div>
                          <Label>Candidate Phone</Label>
                          <Input value={formData.candidate_phone} onChange={e => setFormData({ ...formData, candidate_phone: e.target.value })} placeholder="+234..." />
                        </div>
                        <div>
                          <Label>Suggested Role/Job Title</Label>
                          <Input value={formData.job_title} onChange={e => setFormData({ ...formData, job_title: e.target.value })} placeholder="e.g. Software Engineer" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label>Why do you recommend this person?</Label>
                      <Textarea
                        value={formData.notes}
                        onChange={e => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Tell us about their skills, experience, and why they'd be a great fit..."
                        rows={4}
                      />
                    </div>

                    <Button type="submit" size="lg" disabled={submitting} className="w-full">
                      {submitting ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</>
                      ) : (
                        <>Submit Referral <ArrowRight className="ml-2 h-4 w-4" /></>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      </div>
    </>
  );
};

export default ReferralPage;
