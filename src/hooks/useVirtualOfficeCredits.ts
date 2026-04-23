import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface VirtualOfficeCredit {
  id: string;
  virtual_office_id: string;
  total_credits: number;
  used_credits: number;
  available_credits: number;
  credit_type: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CreditCheckResult {
  available_credits: number;
  requested_hours: number;
  sufficient_credits: boolean;
}

export const useVirtualOfficeCredits = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [credits, setCredits] = useState<VirtualOfficeCredit[]>([]);

  const checkCredits = useCallback(async (virtualOfficeId: string, hoursNeeded: number) => {
    if (!user) {
      toast.error('Please log in to check credits');
      return null;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('check-vo-credits', {
        body: {
          virtual_office_id: virtualOfficeId,
          hours_needed: hoursNeeded
        }
      });

      if (error) {
        console.error('Credit check error:', error);
        toast.error('Failed to check available credits');
        return null;
      }

      if (!data.success) {
        toast.error(data.error || 'Failed to check credits');
        return null;
      }

      setCredits(data.credit_details || []);
      return {
        creditCheck: data.credit_check as CreditCheckResult,
        canBookWithCredits: data.can_book_with_credits,
        planType: data.plan_type,
        creditDetails: data.credit_details
      };
    } catch (error) {
      console.error('Error checking credits:', error);
      toast.error('Failed to check available credits');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const processCreditBooking = useCallback(async (bookingData: {
    virtual_office_id: string;
    room_id: string;
    start_time: string;
    end_time: string;
    date: string;
    hours_needed: number;
    guest_name?: string;
    guest_email?: string;
    notes?: string;
  }) => {
    if (!user) {
      toast.error('Please log in to make a booking');
      return null;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('process-vo-credit-booking', {
        body: bookingData
      });

      if (error) {
        console.error('Credit booking error:', error);
        toast.error('Failed to process credit booking');
        return null;
      }

      if (!data.success) {
        toast.error(data.error || 'Failed to process booking');
        return null;
      }

      toast.success(`Booking confirmed! Used ${data.credits_used} credits. ${data.remaining_credits} credits remaining.`);
      return data;
    } catch (error) {
      console.error('Error processing credit booking:', error);
      toast.error('Failed to process credit booking');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getTotalAvailableCredits = useCallback(() => {
    return credits.reduce((sum, credit) => sum + credit.available_credits, 0);
  }, [credits]);

  return {
    loading,
    credits,
    checkCredits,
    processCreditBooking,
    getTotalAvailableCredits
  };
};