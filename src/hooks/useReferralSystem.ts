import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Referral {
  id: string;
  referrer_id: string;
  referee_id?: string;
  referral_code: string;
  status: 'pending' | 'completed' | 'cancelled';
  conversion_date?: string;
  referrer_reward_amount?: number;
  referee_reward_amount?: number;
  program_id?: string;
  created_at: string;
}

interface ReferralStats {
  total_referrals: number;
  completed_referrals: number;
  pending_referrals: number;
  total_earnings: number;
  conversion_rate: number;
}

export const useReferralSystem = () => {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchMyReferrals = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('referral-system/my-referrals');

      if (error) throw error;
      setReferrals(data || []);
    } catch (error) {
      console.error('Error fetching referrals:', error);
      toast({
        title: "Error",
        description: "Failed to fetch your referrals",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('referral-system/stats');

      if (error) throw error;
      setStats(data);
    } catch (error) {
      console.error('Error fetching referral stats:', error);
      toast({
        title: "Error",
        description: "Failed to fetch referral statistics",
        variant: "destructive",
      });
    }
  };

  const createReferralCode = async (programId?: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('referral-system/create-code', {
        body: {
          program_id: programId
        }
      });

      if (error) throw error;
      
      toast({
        title: "Success",
        description: `Referral code ${data.referral_code} created successfully!`,
      });
      
      await fetchMyReferrals();
      return data;
    } catch (error) {
      console.error('Error creating referral code:', error);
      toast({
        title: "Error",
        description: "Failed to create referral code",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const validateReferralCode = async (code: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('referral-system/validate-code', {
        body: {
          referral_code: code
        }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error validating referral code:', error);
      toast({
        title: "Error",
        description: "Failed to validate referral code",
        variant: "destructive",
      });
      throw error;
    }
  };

  const completeReferral = async (code: string, refereeId: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('referral-system/complete-referral', {
        body: {
          referral_code: code,
          referee_id: refereeId
        }
      });

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Referral completed successfully!",
      });
      
      await fetchMyReferrals();
      await fetchStats();
      return data;
    } catch (error) {
      console.error('Error completing referral:', error);
      toast({
        title: "Error",
        description: "Failed to complete referral",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const shareReferralCode = async (code: string, platform: 'email' | 'sms' | 'whatsapp' | 'copy') => {
    const referralUrl = `${window.location.origin}/signup?ref=${code}`;
    const message = `Join WorkCentral using my referral code ${code} and get exclusive benefits! Sign up here: ${referralUrl}`;

    try {
      switch (platform) {
        case 'email':
          window.location.href = `mailto:?subject=Join WorkCentral&body=${encodeURIComponent(message)}`;
          break;
        case 'sms':
          window.location.href = `sms:?body=${encodeURIComponent(message)}`;
          break;
        case 'whatsapp':
          window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
          break;
        case 'copy':
          await navigator.clipboard.writeText(referralUrl);
          toast({
            title: "Copied!",
            description: "Referral link copied to clipboard",
          });
          break;
      }
    } catch (error) {
      console.error('Error sharing referral code:', error);
      toast({
        title: "Error",
        description: "Failed to share referral code",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchMyReferrals();
    fetchStats();
  }, []);

  return {
    referrals,
    stats,
    loading,
    fetchMyReferrals,
    fetchStats,
    createReferralCode,
    validateReferralCode,
    completeReferral,
    shareReferralCode
  };
};