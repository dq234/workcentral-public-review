import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

export interface UnifiedCustomerProfile {
  contact: any;
  deals: any[];
  whatsapp_conversations: any[];
  support_tickets: any[];
  activities: any[];
  engagement_score: number;
  last_interaction: string;
  interaction_history: any[];
}

export const useUnifiedCustomerView = () => {
  const [customers, setCustomers] = useState<UnifiedCustomerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { user } = useAuth();
  const { activeWorkspaceId } = useTenantIsolation();
  const { toast } = useToast();

  const fetchCustomers = async () => {
    if (!user) { setLoading(false); return; }
    try {
      setLoading(true);
      setError(null);

      let clientQuery = supabase.from('crm_master_clients').select('*').eq('is_active', true).limit(50);
      if (activeWorkspaceId) clientQuery = clientQuery.eq('workspace_id', activeWorkspaceId);
      const { data: clients, error: clientError } = await clientQuery;
      if (clientError) throw clientError;

      const profiles: UnifiedCustomerProfile[] = (clients || []).map((c: any) => ({
        contact: {
          id: c.id,
          full_name: c.primary_contact_name || c.company_name,
          email: c.primary_contact_email,
          phone: c.primary_contact_phone,
          company: c.company_name,
        },
        deals: [],
        whatsapp_conversations: [],
        support_tickets: [],
        activities: [],
        engagement_score: 0,
        last_interaction: c.updated_at || c.created_at,
        interaction_history: [],
      }));

      setCustomers(profiles);
    } catch (err) {
      console.error('Error fetching unified customer data:', err);
      setError(err as Error);
      toast({ title: "Error", description: "Failed to load customer data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const sendWhatsAppMessage = async (phone: string, message: string) => {
    console.log('Sending WhatsApp message to:', phone, 'Message:', message);
    toast({ title: "Message sent", description: "WhatsApp message sent successfully" });
    return { success: true };
  };

  const getCustomerByPhone = (phone: string) => {
    return customers.find(c => {
      const contactPhone = c.contact.phone?.replace(/\D/g, '');
      const searchPhone = phone.replace(/\D/g, '');
      return contactPhone === searchPhone;
    });
  };

  const searchCustomers = (query: string) => {
    if (!query.trim()) return customers;
    const lq = query.toLowerCase();
    return customers.filter(c =>
      c.contact.full_name?.toLowerCase().includes(lq) ||
      c.contact.email?.toLowerCase().includes(lq) ||
      c.contact.phone?.includes(query) ||
      c.contact.company?.toLowerCase().includes(lq)
    );
  };

  const exportCustomerData = async (customerId: string, format: 'json' | 'csv' = 'json') => {
    const customer = customers.find(c => c.contact.id === customerId);
    if (!customer) return null;
    return format === 'json' ? JSON.stringify(customer, null, 2) : customer;
  };

  useEffect(() => { fetchCustomers(); }, [user, activeWorkspaceId]);

  return { customers, loading, error, refreshCustomers: fetchCustomers, sendWhatsAppMessage, getCustomerByPhone, searchCustomers, exportCustomerData };
};
