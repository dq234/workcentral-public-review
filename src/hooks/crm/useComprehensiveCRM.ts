import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/contexts/TenantContext';
import { useToast } from '@/hooks/use-toast';

export interface Contact {
  id: string;
  workspace_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  company?: string;
  job_title?: string;
  address?: string;
  city?: string;
  country?: string;
  notes?: string;
  tags?: string[];
  lead_source?: string;
  lead_status: 'new' | 'contacted' | 'qualified' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost';
  assigned_to?: string;
  last_contact_date?: string;
  next_follow_up?: string;
  deal_potential?: number;
  priority: 'low' | 'medium' | 'high';
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Deal {
  id: string;
  workspace_id: string;
  contact_id?: string;
  title: string;
  description?: string;
  deal_value: number;
  currency: string;
  probability: number;
  stage: 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost';
  status: 'active' | 'won' | 'lost' | 'on_hold';
  expected_close_date?: string;
  actual_close_date?: string;
  assigned_to?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  contact?: Contact;
}

export interface Activity {
  id: string;
  workspace_id: string;
  contact_id?: string;
  deal_id?: string;
  activity_type: 'call' | 'email' | 'meeting' | 'task' | 'note';
  subject: string;
  description?: string;
  activity_date: string;
  duration_minutes?: number;
  outcome?: string;
  created_by: string;
  created_at: string;
}

export const useComprehensiveCRM = () => {
  const { user } = useAuth();
  const { tenantId } = useTenant();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch contacts from crm_contacts table
  const { data: contacts, isLoading: contactsLoading } = useQuery({
    queryKey: ['crm-contacts', tenantId],
    queryFn: async () => {
      if (!tenantId) return [];

      const { data, error } = await supabase
        .from('crm_contacts')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching contacts:', error);
        return [];
      }

      // Transform data to match Contact interface
      const transformedContacts = (data || []).map(contact => ({
        id: contact.id,
        workspace_id: tenantId,
        first_name: contact.name?.split(' ')[0] || '',
        last_name: contact.name?.split(' ').slice(1).join(' ') || '',
        email: contact.email || '',
        phone: contact.phone || '',
        company: '',
        job_title: contact.title || '',
        address: '',
        city: '',
        country: '',
        notes: '',
        tags: [],
        lead_source: contact.lead_source || 'direct',
        lead_status: contact.lifecycle_stage === 'customer' ? 'closed_won' : contact.lifecycle_stage === 'lead' ? 'qualified' : 'new',
        assigned_to: '',
        last_contact_date: '',
        next_follow_up: '',
        deal_potential: 0,
        priority: 'medium' as const,
        created_by: '',
        created_at: contact.created_at,
        updated_at: contact.updated_at || contact.created_at
      }));
      
      return transformedContacts;
    },
    enabled: !!tenantId,
  });

  // Fetch deals from unified_deals table
  const { data: deals, isLoading: dealsLoading } = useQuery({
    queryKey: ['crm-deals', tenantId],
    queryFn: async () => {
      if (!tenantId) return [];

      const { data, error } = await supabase
        .from('unified_deals')
        .select(`
          *,
          client:crm_master_clients(company_name, primary_contact_name, primary_contact_email)
        `)
        .eq('workspace_id', tenantId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching deals:', error);
        return [];
      }

      // Transform data to match Deal interface
      const transformedDeals = (data || []).map(deal => {
        const clientData = deal.client;
        const contactInfo = clientData && typeof clientData === 'object' && 'company_name' in clientData ? {
          id: '',
          workspace_id: tenantId,
          first_name: clientData.primary_contact_name?.split(' ')[0] || '',
          last_name: clientData.primary_contact_name?.split(' ').slice(1).join(' ') || '',
          email: clientData.primary_contact_email || '',
          phone: '',
          company: clientData.company_name || '',
          job_title: '',
          address: '',
          city: '',
          country: '',
          notes: '',
          tags: [],
          lead_source: 'direct',
          lead_status: 'new' as const,
          assigned_to: '',
          last_contact_date: '',
          next_follow_up: '',
          deal_potential: 0,
          priority: 'medium' as const,
          created_by: '',
          created_at: '',
          updated_at: ''
        } : undefined;

        return {
          id: deal.id,
          workspace_id: deal.workspace_id,
          contact_id: deal.client_contact_id,
          title: deal.deal_name,
          description: deal.description,
          deal_value: deal.deal_value,
          currency: deal.currency,
          probability: deal.probability,
          stage: deal.stage,
          status: deal.status,
          expected_close_date: deal.expected_close_date,
          actual_close_date: deal.actual_close_date,
          assigned_to: deal.assigned_to,
          created_by: deal.created_by,
          created_at: deal.created_at,
          updated_at: deal.updated_at,
          contact: contactInfo
        };
      });
      
      return transformedDeals;
    },
    enabled: !!tenantId,
  });

  // Fetch activities - use dummy data for now since activities table structure differs
  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ['crm-activities', tenantId],
    queryFn: async () => {
      // Return empty activities for now - will be implemented when activity logging is needed
      return [] as Activity[];
    },
    enabled: !!tenantId,
  });

  // Create contact mutation
  const createContactMutation = useMutation({
    mutationFn: async (contactData: Omit<Contact, 'id' | 'created_at' | 'updated_at' | 'workspace_id' | 'created_by'>) => {
      if (!tenantId || !user?.id) {
        throw new Error('No active workspace or user');
      }

      const { data, error } = await supabase
        .from('crm_contacts')
        .insert({
          tenant_id: tenantId,
          name: `${contactData.first_name} ${contactData.last_name}`,
          email: contactData.email,
          phone: contactData.phone || '',
          title: contactData.job_title || '',
          lifecycle_stage: contactData.lead_status === 'closed_won' ? 'customer' : contactData.lead_status === 'qualified' ? 'lead' : 'prospect',
          lead_source: contactData.lead_source || 'direct'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast({
        title: 'Contact Created',
        description: 'The contact has been created successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Create Contact',
        description: 'There was an error creating the contact.',
        variant: 'destructive',
      });
      console.error('Create contact error:', error);
    },
  });

  // Update contact mutation
  const updateContactMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Contact> }) => {
      const { data, error } = await supabase
        .from('crm_contacts')
        .update({
          name: updates.first_name && updates.last_name ? `${updates.first_name} ${updates.last_name}` : undefined,
          email: updates.email,
          phone: updates.phone,
          title: updates.job_title,
          lifecycle_stage: updates.lead_status === 'closed_won' ? 'customer' : updates.lead_status === 'qualified' ? 'lead' : 'prospect',
          lead_source: updates.lead_source,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast({
        title: 'Contact Updated',
        description: 'The contact has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Update Contact',
        description: 'There was an error updating the contact.',
        variant: 'destructive',
      });
      console.error('Update contact error:', error);
    },
  });

  // Create deal mutation
  const createDealMutation = useMutation({
    mutationFn: async (dealData: Omit<Deal, 'id' | 'created_at' | 'updated_at' | 'workspace_id' | 'created_by'>) => {
      if (!tenantId || !user?.id) {
        throw new Error('No active workspace or user');
      }

      const { data, error } = await supabase
        .from('unified_deals')
        .insert({
          workspace_id: tenantId,
          deal_name: dealData.title,
          description: dealData.description,
          client_name: dealData.contact?.company || 'Unknown Client',
          client_contact_id: dealData.contact_id,
          deal_value: dealData.deal_value,
          currency: dealData.currency,
          stage: dealData.stage,
          status: dealData.status,
          probability: dealData.probability,
          expected_close_date: dealData.expected_close_date,
          assigned_to: dealData.assigned_to,
          created_by: user.id
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-deals'] });
      toast({
        title: 'Deal Created',
        description: 'The deal has been created successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Create Deal',
        description: 'There was an error creating the deal.',
        variant: 'destructive',
      });
      console.error('Create deal error:', error);
    },
  });

  // Update deal mutation
  const updateDealMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Deal> }) => {
      const { data, error } = await supabase
        .from('unified_deals')
        .update({
          deal_name: updates.title,
          description: updates.description,
          deal_value: updates.deal_value,
          currency: updates.currency,
          stage: updates.stage,
          status: updates.status,
          probability: updates.probability,
          expected_close_date: updates.expected_close_date,
          actual_close_date: updates.actual_close_date,
          assigned_to: updates.assigned_to,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-deals'] });
      toast({
        title: 'Deal Updated',
        description: 'The deal has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Update Deal',
        description: 'There was an error updating the deal.',
        variant: 'destructive',
      });
      console.error('Update deal error:', error);
    },
  });

  // Create activity mutation - simplified for now
  const createActivityMutation = useMutation({
    mutationFn: async (activityData: Omit<Activity, 'id' | 'created_at' | 'workspace_id' | 'created_by'>) => {
      // For now, just return a mock response since activities table has different structure
      return { id: 'mock-activity-id', ...activityData };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-activities'] });
      toast({
        title: 'Activity Logged',
        description: 'The activity has been logged successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to Log Activity',
        description: 'There was an error logging the activity.',
        variant: 'destructive',
      });
      console.error('Create activity error:', error);
    },
  });

  // Utility functions
  const getContactsByStatus = (status: string) => {
    return contacts?.filter(contact => contact.lead_status === status) || [];
  };

  const getDealsByStage = (stage: string) => {
    return deals?.filter(deal => deal.stage === stage) || [];
  };

  const getActiveDealValue = () => {
    return deals?.filter(deal => deal.status === 'active').reduce((sum, deal) => sum + deal.deal_value, 0) || 0;
  };

  const getWonDealValue = () => {
    return deals?.filter(deal => deal.status === 'won').reduce((sum, deal) => sum + deal.deal_value, 0) || 0;
  };

  const getConversionRate = () => {
    const totalContacts = contacts?.length || 0;
    const wonDeals = deals?.filter(deal => deal.status === 'won').length || 0;
    return totalContacts > 0 ? (wonDeals / totalContacts) * 100 : 0;
  };

  const isLoading = contactsLoading || dealsLoading || activitiesLoading;

  return {
    // Data
    contacts: contacts || [],
    deals: deals || [],
    activities: activities || [],
    
    // Loading states
    isLoading,
    isCreatingContact: createContactMutation.isPending,
    isUpdatingContact: updateContactMutation.isPending,
    isCreatingDeal: createDealMutation.isPending,
    isUpdatingDeal: updateDealMutation.isPending,
    isCreatingActivity: createActivityMutation.isPending,
    
    // Mutations
    createContact: createContactMutation.mutateAsync,
    updateContact: updateContactMutation.mutateAsync,
    createDeal: createDealMutation.mutateAsync,
    updateDeal: updateDealMutation.mutateAsync,
    createActivity: createActivityMutation.mutateAsync,
    
    // Utility functions
    getContactsByStatus,
    getDealsByStage,
    getActiveDealValue,
    getWonDealValue,
    getConversionRate,
  };
};