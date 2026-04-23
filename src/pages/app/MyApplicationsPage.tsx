import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  User, Briefcase, FileText, Clock, CheckCircle, XCircle, 
  Loader2, MapPin, Building2, ExternalLink
} from 'lucide-react';
import { useCandidateProfile, useMyApplications } from '@/hooks/jobs/useCandidateProfile';
import { useAuth } from '@/hooks/useAuth';
import { format } from 'date-fns';

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  applied: { label: 'Applied', color: 'bg-blue-100 text-blue-800', icon: <Clock className="h-3 w-3" /> },
  screening: { label: 'Screening', color: 'bg-yellow-100 text-yellow-800', icon: <Loader2 className="h-3 w-3" /> },
  interview: { label: 'Interview', color: 'bg-purple-100 text-purple-800', icon: <Briefcase className="h-3 w-3" /> },
  offer: { label: 'Offer', color: 'bg-green-100 text-green-800', icon: <CheckCircle className="h-3 w-3" /> },
  hired: { label: 'Hired', color: 'bg-emerald-100 text-emerald-800', icon: <CheckCircle className="h-3 w-3" /> },
  rejected: { label: 'Not Selected', color: 'bg-red-100 text-red-800', icon: <XCircle className="h-3 w-3" /> },
};

const MyApplicationsPage: React.FC = () => {
  const { user } = useAuth();
  const { profile, isLoading: profileLoading, upsertProfile } = useCandidateProfile();
  const { data: applications, isLoading: appsLoading } = useMyApplications();

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    linkedin_url: '',
    bio: '',
    skills: '',
    preferred_locations: '',
  });

  // Sync form when profile loads
  React.useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        linkedin_url: profile.linkedin_url || '',
        bio: profile.bio || '',
        skills: profile.skills?.join(', ') || '',
        preferred_locations: profile.preferred_locations?.join(', ') || '',
      });
    } else if (user) {
      setFormData(prev => ({
        ...prev,
        email: user.email || '',
        full_name: user.user_metadata?.full_name || '',
      }));
    }
  }, [profile, user]);

  const handleSaveProfile = () => {
    upsertProfile.mutate({
      full_name: formData.full_name,
      email: formData.email,
      phone: formData.phone,
      linkedin_url: formData.linkedin_url,
      bio: formData.bio,
      skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
      preferred_locations: formData.preferred_locations.split(',').map(s => s.trim()).filter(Boolean),
    });
  };

  return (
    <>
      <Helmet>
        <title>My Applications | WorkCentral</title>
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-2">My Applications</h1>
        <p className="text-muted-foreground mb-8">Track your job applications and manage your candidate profile</p>

        <Tabs defaultValue="applications">
          <TabsList className="mb-6">
            <TabsTrigger value="applications" className="gap-2">
              <Briefcase className="h-4 w-4" /> Applications
            </TabsTrigger>
            <TabsTrigger value="profile" className="gap-2">
              <User className="h-4 w-4" /> Profile
            </TabsTrigger>
          </TabsList>

          {/* Applications Tab */}
          <TabsContent value="applications">
            {appsLoading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary mb-4" />
                <p className="text-muted-foreground">Loading applications...</p>
              </div>
            ) : !applications?.length ? (
              <Card>
                <CardContent className="text-center py-16">
                  <FileText className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Applications Yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Start exploring jobs and submit your first application
                  </p>
                  <div className="flex justify-center gap-3">
                    <Button asChild>
                      <a href="/careers">Browse Careers</a>
                    </Button>
                    <Button variant="outline" asChild>
                      <a href="/learn/jobs">Recraft Jobs</a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {applications.map((app: any) => {
                  const status = statusConfig[app.status] || statusConfig.applied;
                  const job = app.jobs;
                  return (
                    <Card key={app.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-1">{job?.title || 'Unknown Position'}</h3>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                              {job?.department && (
                                <span className="flex items-center gap-1">
                                  <Building2 className="h-3 w-3" /> {job.department}
                                </span>
                              )}
                              {job?.location && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" /> {job.location}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" /> Applied {format(new Date(app.created_at), 'MMM d, yyyy')}
                              </span>
                            </div>
                          </div>
                          <Badge className={`${status.color} flex items-center gap-1`}>
                            {status.icon} {status.label}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Candidate Profile
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Complete your profile to use Easy Apply on job listings
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Full Name *</Label>
                    <Input
                      value={formData.full_name}
                      onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <Label>Email *</Label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+234..."
                    />
                  </div>
                  <div>
                    <Label>LinkedIn URL</Label>
                    <Input
                      value={formData.linkedin_url}
                      onChange={e => setFormData({ ...formData, linkedin_url: e.target.value })}
                      placeholder="https://linkedin.com/in/..."
                    />
                  </div>
                </div>

                <div>
                  <Label>Bio</Label>
                  <Textarea
                    value={formData.bio}
                    onChange={e => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="A brief summary of your experience and career goals..."
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Skills (comma-separated)</Label>
                  <Input
                    value={formData.skills}
                    onChange={e => setFormData({ ...formData, skills: e.target.value })}
                    placeholder="React, TypeScript, Project Management..."
                  />
                </div>

                <div>
                  <Label>Preferred Locations (comma-separated)</Label>
                  <Input
                    value={formData.preferred_locations}
                    onChange={e => setFormData({ ...formData, preferred_locations: e.target.value })}
                    placeholder="Lagos, Abuja, Remote..."
                  />
                </div>

                <Separator />

                <Button
                  onClick={handleSaveProfile}
                  disabled={upsertProfile.isPending || !formData.full_name || !formData.email}
                >
                  {upsertProfile.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    'Save Profile'
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default MyApplicationsPage;
