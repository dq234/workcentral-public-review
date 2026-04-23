import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Bell, Loader2, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface JobAlertSignupProps {
  locationPreference?: string;
  departmentPreference?: string;
  className?: string;
}

const JobAlertSignup: React.FC<JobAlertSignupProps> = ({ 
  locationPreference, 
  departmentPreference, 
  className = '' 
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailToUse = email || user?.email;
    if (!emailToUse) {
      toast({ title: 'Email required', description: 'Please enter your email address.', variant: 'destructive' });
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase
        .from('job_alert_subscriptions')
        .insert([{
          user_id: user?.id || null,
          email: emailToUse,
          location_preference: locationPreference || null,
          department_preference: departmentPreference || null,
          is_active: true,
        }]);

      if (error) throw error;
      setSubscribed(true);
      toast({ title: 'Subscribed!', description: 'You\'ll receive alerts when new matching jobs are posted.' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  if (subscribed) {
    return (
      <div className={`flex items-center gap-2 text-sm text-green-600 ${className}`}>
        <CheckCircle className="h-4 w-4" />
        <span>You're subscribed to job alerts!</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubscribe} className={`flex items-center gap-2 ${className}`}>
      <div className="relative flex-1">
        <Bell className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="email"
          placeholder={user?.email ? 'Get job alerts' : 'Your email for job alerts'}
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="pl-9 h-10"
          required={!user?.email}
        />
      </div>
      <Button type="submit" size="sm" disabled={submitting} className="h-10 shrink-0">
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Subscribe'}
      </Button>
    </form>
  );
};

export default JobAlertSignup;
