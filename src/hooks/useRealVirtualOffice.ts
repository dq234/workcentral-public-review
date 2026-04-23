import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useBusinessSetup } from '@/hooks/useBusinessSetup';
import { locationHubs } from '@/data/locations';
import { toast } from 'sonner';

export interface VirtualOfficeRealData {
  id: string;
  plan: string;
  mail_handling: boolean;
  phone_service: boolean;
  reception_service: boolean;
  created_at: string;
  address?: {
    street: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
    location_hub_id: string;
  };
  subscription?: {
    status: string;
    billing_cycle: string;
    next_billing_date: string;
    amount: number;
    currency: string;
    auto_renew: boolean;
  };
  phone?: {
    phone_number: string;
    calls_this_month: number;
    minutes_used: number;
    minutes_total: number;
    is_active: boolean;
  };
  mail: Array<{
    id: string;
    sender: string;
    description: string;
    mail_type: string;
    status: string;
    received_date: string;
    image_url?: string;
    forwarding_address?: string;
    forwarding_date?: string;
  }>;
  mailStats: {
    newItems: number;
    forwardedItems: number;
    totalItems: number;
  };
}

export const useRealVirtualOffice = () => {
  const { user } = useAuth();
  const { businessSetup } = useBusinessSetup();
  const [virtualOffice, setVirtualOffice] = useState<VirtualOfficeRealData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchVirtualOfficeData = async () => {
    if (!user || !businessSetup) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch virtual office selection
      const { data: selection, error: selectionError } = await supabase
        .from('virtual_office_selections')
        .select('*')
        .eq('business_setup_id', businessSetup.id)
        .single();

      if (selectionError && selectionError.code !== 'PGRST116') {
        throw selectionError;
      }

      if (!selection) {
        setVirtualOffice(null);
        return;
      }

      // Fetch address
      const { data: address } = await supabase
        .from('virtual_office_addresses')
        .select('*')
        .eq('virtual_office_id', selection.id)
        .eq('is_primary', true)
        .single();

      // Fetch subscription
      const { data: subscription } = await supabase
        .from('virtual_office_subscriptions')
        .select('*')
        .eq('virtual_office_id', selection.id)
        .eq('status', 'active')
        .single();

      // Fetch phone service
      const { data: phone } = await supabase
        .from('virtual_office_phone_services')
        .select('*')
        .eq('virtual_office_id', selection.id)
        .eq('is_active', true)
        .single();

      // Fetch mail items
      const { data: mail = [] } = await supabase
        .from('virtual_office_mail')
        .select('*')
        .eq('virtual_office_id', selection.id)
        .order('received_date', { ascending: false })
        .limit(20);

      // Calculate mail statistics
      const mailStats = {
        newItems: mail.filter(m => m.status === 'new').length,
        forwardedItems: mail.filter(m => m.status === 'forwarded').length,
        totalItems: mail.length
      };

      // Combine all data
      const virtualOfficeData: VirtualOfficeRealData = {
        ...selection,
        address: address || undefined,
        subscription: subscription || undefined,
        phone: phone || undefined,
        mail,
        mailStats
      };

      setVirtualOffice(virtualOfficeData);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      console.error('Error fetching virtual office:', error);
      toast.error('Failed to load virtual office data');
    } finally {
      setLoading(false);
    }
  };

  // Forward mail action
  const forwardMail = async (mailId: string, forwardingAddress: string) => {
    if (!virtualOffice) return false;

    try {
      const { error } = await supabase
        .from('virtual_office_mail')
        .update({
          status: 'forwarded',
          forwarding_address: forwardingAddress,
          forwarding_date: new Date().toISOString()
        })
        .eq('id', mailId);

      if (error) throw error;

      // Refresh data
      await fetchVirtualOfficeData();
      toast.success('Mail forwarded successfully');
      return true;
    } catch (error) {
      console.error('Error forwarding mail:', error);
      toast.error('Failed to forward mail');
      return false;
    }
  };

  // Archive mail action
  const archiveMail = async (mailId: string) => {
    if (!virtualOffice) return false;

    try {
      const { error } = await supabase
        .from('virtual_office_mail')
        .update({ status: 'archived' })
        .eq('id', mailId);

      if (error) throw error;

      // Refresh data
      await fetchVirtualOfficeData();
      toast.success('Mail archived successfully');
      return true;
    } catch (error) {
      console.error('Error archiving mail:', error);
      toast.error('Failed to archive mail');
      return false;
    }
  };

  // Mark mail as viewed
  const viewMail = async (mailId: string) => {
    if (!virtualOffice) return false;

    try {
      const { error } = await supabase
        .from('virtual_office_mail')
        .update({ status: 'viewed' })
        .eq('id', mailId)
        .eq('status', 'new');

      if (error) throw error;

      // Refresh data
      await fetchVirtualOfficeData();
      return true;
    } catch (error) {
      console.error('Error updating mail status:', error);
      return false;
    }
  };

  // Set up real-time subscriptions
  useEffect(() => {
    if (!user || !businessSetup) return;

    // Subscribe to virtual office mail changes
    const mailChannel = supabase
      .channel('virtual-office-mail-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'virtual_office_mail'
        },
        (payload) => {
          console.log('Mail change detected:', payload);
          fetchVirtualOfficeData();
        }
      )
      .subscribe();

    // Subscribe to virtual office subscription changes
    const subscriptionChannel = supabase
      .channel('virtual-office-subscription-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'virtual_office_subscriptions'
        },
        (payload) => {
          console.log('Subscription change detected:', payload);
          fetchVirtualOfficeData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(mailChannel);
      supabase.removeChannel(subscriptionChannel);
    };
  }, [user?.id, businessSetup?.id]);

  // Initial data fetch
  useEffect(() => {
    fetchVirtualOfficeData();
  }, [user?.id, businessSetup?.id]);

  return {
    virtualOffice,
    loading,
    error,
    forwardMail,
    archiveMail,
    viewMail,
    refreshData: fetchVirtualOfficeData
  };
};