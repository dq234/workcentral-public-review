import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Building, Mail, Phone, MapPin, User, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface StaffInvitation {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  position: string;
  department: string;
  start_date: string;
  salary?: number;
  manager_email?: string;
  phone?: string;
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  app_role: string;
  internal_team_role?: string;
  workspace_id: string;
  status: string;
  invitation_token: string;
  expires_at: string;
}

const StaffOnboardingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [invitation, setInvitation] = useState<StaffInvitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [personalInfo, setPersonalInfo] = useState({
    phone: '',
    address: '',
    emergency_contact_name: '',
    emergency_contact_phone: ''
  });

  const token = searchParams.get('token');

  useEffect(() => {
    if (token) {
      fetchInvitation();
    } else {
      setLoading(false);
      toast.error('Invalid invitation link');
    }
  }, [token]);

  const fetchInvitation = async () => {
    try {
      const { data, error } = await supabase
        .from('staff_invitations')
        .select('*')
        .eq('invitation_token', token)
        .eq('status', 'pending')
        .single();

      if (error) {
        console.error('Token validation error:', error);
        console.log('Token used:', token);
        throw error;
      }

      if (!data) {
        console.log('No invitation found for token:', token);
        toast.error('Invitation not found or has expired');
        return;
      }

      // Check if invitation has expired
      if (new Date(data.expires_at) < new Date()) {
        toast.error('This invitation has expired');
        return;
      }

      setInvitation(data);
      // Pre-fill any existing information
      setPersonalInfo({
        phone: data.phone || '',
        address: data.address || '',
        emergency_contact_name: data.emergency_contact_name || '',
        emergency_contact_phone: data.emergency_contact_phone || ''
      });

    } catch (error) {
      console.error('Error fetching invitation:', error);
      toast.error('Failed to load invitation details');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptInvitation = async () => {
    if (!user) {
      toast.error('Please sign in to accept this invitation');
      navigate('/auth?redirect=' + encodeURIComponent(window.location.pathname + window.location.search));
      return;
    }

    setAccepting(true);

    try {
      // First update the invitation with additional personal info
      if (personalInfo.phone || personalInfo.address || personalInfo.emergency_contact_name || personalInfo.emergency_contact_phone) {
        const { error: updateError } = await supabase
          .from('staff_invitations')
          .update({
            phone: personalInfo.phone || invitation?.phone,
            address: personalInfo.address || invitation?.address,
            emergency_contact_name: personalInfo.emergency_contact_name || invitation?.emergency_contact_name,
            emergency_contact_phone: personalInfo.emergency_contact_phone || invitation?.emergency_contact_phone
          })
          .eq('id', invitation?.id);

        if (updateError) {
          console.error('Error updating invitation:', updateError);
          // Don't fail the whole process for this
        }
      }

      // Accept the invitation
      const { data, error } = await supabase.rpc('accept_staff_invitation', {
        p_invitation_token: token,
        p_user_id: user.id
      });

      if (error) throw error;

      const result = data as any;
      if (result?.success) {
        toast.success('Welcome to the team! Your account has been set up successfully.');
        navigate('/app');
      } else {
        throw new Error(result?.error || 'Failed to accept invitation');
      }

    } catch (error) {
      console.error('Error accepting invitation:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to accept invitation');
    } finally {
      setAccepting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading invitation details...</p>
        </div>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center pt-6">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Invalid Invitation</h2>
            <p className="text-muted-foreground mb-4">
              This invitation link is invalid or has expired.
            </p>
            <Button onClick={() => navigate('/')}>Go Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome to the Team!</h1>
          <p className="text-muted-foreground">
            Complete your onboarding to get started
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Building className="h-5 w-5 mr-2" />
              Your Position Details
            </CardTitle>
            <CardDescription>
              Review your employment information and complete any missing details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Position Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Name</Label>
                <p className="font-medium">{invitation.first_name} {invitation.last_name}</p>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Email</Label>
                <p className="font-medium flex items-center">
                  <Mail className="h-4 w-4 mr-2" />
                  {invitation.email}
                </p>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Position</Label>
                <p className="font-medium">{invitation.position}</p>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Department</Label>
                <p className="font-medium">{invitation.department}</p>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Start Date</Label>
                <p className="font-medium">{new Date(invitation.start_date).toLocaleDateString()}</p>
              </div>
              {invitation.manager_email && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-muted-foreground">Manager</Label>
                  <p className="font-medium">{invitation.manager_email}</p>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <Badge variant="outline">{invitation.app_role}</Badge>
              {invitation.internal_team_role && (
                <Badge variant="secondary">{invitation.internal_team_role.replace('_', ' ')}</Badge>
              )}
            </div>

            <hr />

            {/* Personal Information Form */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium flex items-center">
                <User className="h-5 w-5 mr-2" />
                Complete Your Profile
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      value={personalInfo.phone}
                      onChange={(e) => setPersonalInfo(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+1 (555) 123-4567"
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="emergency_contact_name">Emergency Contact Name</Label>
                  <Input
                    id="emergency_contact_name"
                    value={personalInfo.emergency_contact_name}
                    onChange={(e) => setPersonalInfo(prev => ({ ...prev, emergency_contact_name: e.target.value }))}
                    placeholder="Jane Doe"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="emergency_contact_phone">Emergency Contact Phone</Label>
                  <Input
                    id="emergency_contact_phone"
                    value={personalInfo.emergency_contact_phone}
                    onChange={(e) => setPersonalInfo(prev => ({ ...prev, emergency_contact_phone: e.target.value }))}
                    placeholder="+1 (555) 987-6543"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Textarea
                    id="address"
                    value={personalInfo.address}
                    onChange={(e) => setPersonalInfo(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="123 Main St, City, State, ZIP"
                    className="pl-10"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button 
                onClick={handleAcceptInvitation} 
                disabled={accepting || !user}
                className="min-w-[150px]"
              >
                {accepting ? (
                  'Setting up...'
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Accept & Join Team
                  </>
                )}
              </Button>
            </div>

            {!user && (
              <div className="text-center pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-3">
                  You need to sign in to accept this invitation
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/auth?redirect=' + encodeURIComponent(window.location.pathname + window.location.search))}
                >
                  Sign In
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StaffOnboardingPage;