/**
 * Phase 2: Internship Application Page
 * Public page for applying to internships with eligibility checking
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { 
  Briefcase, 
  ArrowLeft,
  MapPin,
  Clock,
  DollarSign,
  Building2,
  Calendar,
  Loader2
} from 'lucide-react';

import EligibilityChecker from '@/modules/placement/components/EligibilityChecker';
import type { InternshipRole } from '@/modules/placement/types/placement';

export default function InternshipApplicationPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [internship, setInternship] = useState<InternshipRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [formData, setFormData] = useState({
    cover_letter: '',
    phone: '',
    portfolio_url: ''
  });

  useEffect(() => {
    const fetchInternship = async () => {
      if (!id) return;

      try {
        const { data, error } = await supabase
          .from('recraft_internship_roles')
          .select(`
            *,
            partner_employer:recraft_partner_employers(id, name, industry, verified, website)
          `)
          .eq('id', id)
          .single();

        if (error) throw error;
        setInternship(data as InternshipRole);
      } catch (err: any) {
        console.error('Error fetching internship:', err);
        toast.error('Failed to load internship details');
      } finally {
        setLoading(false);
      }
    };

    fetchInternship();
  }, [id]);

  const handleSubmitApplication = async () => {
    if (!user || !internship) return;

    try {
      setSubmitting(true);

      // First, get or create candidate record
      const { data: existingCandidate } = await supabase
        .from('candidates')
        .select('id')
        .eq('email', user.email)
        .maybeSingle();

      let candidateId = existingCandidate?.id;

      if (!candidateId) {
        // Create new candidate
        const { data: newCandidate, error: candidateError } = await supabase
          .from('candidates')
          .insert([{
            tenant_id: internship.tenant_id,
            user_id: user.id,
            first_name: user.user_metadata?.full_name?.split(' ')[0] || 'Unknown',
            last_name: user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || '',
            email: user.email || '',
            phone: formData.phone || null,
            source: 'recraft_internship'
          }])
          .select('id')
          .single();

        if (candidateError) throw candidateError;
        candidateId = newCandidate.id;
      }

      // Create application
      const { error: applicationError } = await supabase
        .from('applications')
        .insert([{
          tenant_id: internship.tenant_id,
          candidate_id: candidateId,
          job_id: null, // No job for internship applications
          internship_role_id: internship.id,
          application_type: 'internship',
          status: 'applied',
          application_data: {
            cover_letter: formData.cover_letter,
            portfolio_url: formData.portfolio_url
          }
        }]);

      if (applicationError) throw applicationError;

      // Create placement link if not exists
      await supabase
        .from('recraft_candidate_links')
        .upsert([{
          user_id: user.id,
          candidate_id: candidateId,
          source: 'internship_application'
        }], { onConflict: 'user_id,candidate_id' });

      toast.success('Application submitted successfully!');
      navigate('/learn/placement');
    } catch (err: any) {
      console.error('Error submitting application:', err);
      toast.error('Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-16 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!internship) {
    return (
      <div className="container mx-auto py-16">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-8 text-center">
            <Briefcase className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">Internship Not Found</h2>
            <p className="text-muted-foreground mb-4">
              This internship may have been removed or is no longer available.
            </p>
            <Link to="/learn/placement">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Placement Portal
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto py-16">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <Briefcase className="h-12 w-12 mx-auto mb-4 text-primary" />
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              Please sign in to apply for this internship
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link to={`/auth?redirect=/learn/internships/${id}/apply`}>
              <Button className="w-full">
                Sign In to Apply
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 max-w-4xl">
      <Link to="/learn/placement" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Placement Portal
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Internship Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl">{internship.title}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-2">
                    <Building2 className="h-4 w-4" />
                    {internship.partner_employer?.name || 'Partner Employer'}
                    {internship.partner_employer?.verified && (
                      <Badge variant="outline" className="text-xs">Verified</Badge>
                    )}
                  </CardDescription>
                </div>
                <Badge className={internship.status === 'open' ? 'bg-green-100 text-green-800' : ''}>
                  {internship.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-4 text-sm">
                {internship.location && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {internship.location}
                  </div>
                )}
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {internship.duration_months} months
                </div>
                {internship.is_paid && internship.stipend_amount && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <DollarSign className="h-4 w-4" />
                    {internship.stipend_currency} {internship.stipend_amount.toLocaleString()}/month
                  </div>
                )}
                {internship.start_date && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Starts {new Date(internship.start_date).toLocaleDateString()}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                {internship.is_paid && <Badge variant="secondary">Paid</Badge>}
                {internship.is_remote && <Badge variant="outline">Remote</Badge>}
              </div>

              <Separator />

              {internship.description && (
                <div>
                  <h3 className="font-medium mb-2">About the Role</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {internship.description}
                  </p>
                </div>
              )}

              {internship.requirements && internship.requirements.length > 0 && (
                <div>
                  <h3 className="font-medium mb-2">Requirements</h3>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1">
                    {internship.requirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Application Form */}
          {showApplicationForm && (
            <Card>
              <CardHeader>
                <CardTitle>Your Application</CardTitle>
                <CardDescription>
                  Complete the form below to apply for this internship
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cover_letter">Cover Letter / Why You're Interested</Label>
                  <Textarea
                    id="cover_letter"
                    value={formData.cover_letter}
                    onChange={(e) => setFormData({ ...formData, cover_letter: e.target.value })}
                    placeholder="Tell us why you're interested in this internship..."
                    rows={5}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+254..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="portfolio_url">Portfolio/LinkedIn URL</Label>
                    <Input
                      id="portfolio_url"
                      value={formData.portfolio_url}
                      onChange={(e) => setFormData({ ...formData, portfolio_url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleSubmitApplication} 
                  className="w-full"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Application'
                  )}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Eligibility Sidebar */}
        <div className="lg:col-span-1">
          <EligibilityChecker
            userId={user.id}
            targetType="internship"
            targetId={internship.id}
            targetTitle={internship.title}
            onApply={() => setShowApplicationForm(true)}
            showApplyButton={!showApplicationForm}
          />
        </div>
      </div>
    </div>
  );
}
