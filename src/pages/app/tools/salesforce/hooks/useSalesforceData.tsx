import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { 
  fetchLeads, createLead, updateLead,
  fetchDeals, createDeal, updateDeal,
  fetchActivities, createActivity, updateActivity,
  createSalesRep
} from '../api/salesforceApi';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useAuth } from '@/hooks/useAuth';
import { Lead, Deal, Activity } from '../types';
import { toast } from 'sonner';

export const useSalesforceData = () => {
  const { activeWorkspace } = useWorkspace();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Leads
  const { 
    data: leads = [], 
    isLoading: isLoadingLeads,
    error: leadsError
  } = useQuery({
    queryKey: ['leads', activeWorkspace?.id],
    queryFn: () => fetchLeads(activeWorkspace?.id || ''),
    enabled: !!activeWorkspace?.id,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false
  });

  const createLeadMutation = useMutation({
    mutationFn: (newLead: Partial<Lead>) => createLead(newLead, activeWorkspace?.id || ''),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      toast.success('Lead created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create lead');
      console.error('Create lead error:', error);
    }
  });

  const updateLeadMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Lead> }) => 
      updateLead(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      toast.success('Lead updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update lead');
      console.error('Update lead error:', error);
    }
  });

  // Deals
  const { 
    data: deals = [], 
    isLoading: isLoadingDeals,
    error: dealsError
  } = useQuery({
    queryKey: ['deals', activeWorkspace?.id],
    queryFn: () => fetchDeals(activeWorkspace?.id || ''),
    enabled: !!activeWorkspace?.id,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false
  });

  const createDealMutation = useMutation({
    mutationFn: (newDeal: Partial<Deal>) => createDeal(newDeal, activeWorkspace?.id || ''),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      toast.success('Deal created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create deal');
      console.error('Create deal error:', error);
    }
  });

  const updateDealMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Deal> }) => 
      updateDeal(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      toast.success('Deal updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update deal');
      console.error('Update deal error:', error);
    }
  });

  // Activities
  const { 
    data: activities = [], 
    isLoading: isLoadingActivities,
    error: activitiesError
  } = useQuery({
    queryKey: ['activities', activeWorkspace?.id],
    queryFn: () => fetchActivities(activeWorkspace?.id || ''),
    enabled: !!activeWorkspace?.id,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false
  });

  const createActivityMutation = useMutation({
    mutationFn: (newActivity: Partial<Activity>) => createActivity(newActivity, activeWorkspace?.id || ''),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      toast.success('Activity created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create activity');
      console.error('Create activity error:', error);
    }
  });

  const updateActivityMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Activity> }) => 
      updateActivity(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      toast.success('Activity updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update activity');
      console.error('Update activity error:', error);
    }
  });

  // Sales Rep mutations
  const createSalesRepMutation = useMutation({
    mutationFn: (data: any) => createSalesRep(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salesReps'] });
      toast.success('Sales representative created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create sales representative');
      console.error('Create sales rep error:', error);
    }
  });

  // Transform data to match component expectations
  const transformedLeads = leads.map((lead: any) => ({
    id: lead.id,
    firstName: lead.name?.split(' ')[0] || 'Unknown',
    lastName: lead.name?.split(' ').slice(1).join(' ') || '',
    email: lead.email || '',
    phone: lead.phone || '',
    company: lead.company || '',
    title: lead.job_title || '',
    source: lead.source || 'unknown',
    status: lead.status || 'new',
    score: lead.lead_score || lead.ai_score || 0,
    assignedTo: lead.assigned_to || '',
    createdAt: lead.created_at,
    updatedAt: lead.updated_at,
    lastContactedAt: null,
    convertedAt: null,
    tags: Array.isArray(lead.tags) ? lead.tags : [],
    notes: lead.notes || '',
    customFields: lead.enrichment_data || {},
    activities: []
  }));

  const transformedDeals = deals.map((deal: any) => ({
    id: deal.id,
    name: deal.name,
    value: deal.value || 0,
    stage: deal.stage || 'Prospecting',
    probability: 25, // TODO: Calculate based on stage
    expectedCloseDate: deal.expected_close_date || '',
    actualCloseDate: null,
    ownerId: deal.user_id || '',
    accountId: deal.contact_id || '',
    contactId: deal.contact_id || '',
    source: 'unknown',
    status: deal.status || 'open',
    reason: '',
    description: deal.notes || '',
    createdAt: deal.created_at,
    updatedAt: deal.updated_at,
    products: [],
    activities: [],
    documents: [],
    competitors: [],
    nextSteps: '',
    lossReason: null
  }));

  const transformedActivities = activities.map((activity: any) => ({
    id: activity.id,
    type: activity.activity_type || 'task',
    subject: activity.subject || '',
    description: activity.description || '',
    ownerId: activity.assigned_to || activity.created_by || '',
    relatedTo: {
      type: (activity.deal_id ? 'deal' : activity.lead_id ? 'lead' : 'account') as 'lead' | 'deal' | 'account' | 'contact',
      id: activity.deal_id || activity.lead_id || ''
    },
    status: (activity.completed_at ? 'completed' : 'planned') as 'planned' | 'completed' | 'cancelled',
    priority: (activity.priority || 'medium') as 'low' | 'medium' | 'high',
    dueDate: activity.scheduled_at,
    completedAt: activity.completed_at,
    duration: activity.duration_minutes,
    outcome: activity.outcome,
    createdAt: activity.created_at,
    updatedAt: activity.updated_at,
    reminders: []
  }));

  return {
    // Data
    leads: transformedLeads,
    deals: transformedDeals,
    activities: transformedActivities,
    
    // Loading states
    isLoadingLeads,
    isLoadingDeals,
    isLoadingActivities,
    isLoading: isLoadingLeads || isLoadingDeals || isLoadingActivities,
    
    // Errors
    leadsError,
    dealsError,
    activitiesError,
    
    // Mutations
    createLead: createLeadMutation.mutate,
    updateLead: updateLeadMutation.mutate,
    createDeal: createDealMutation.mutate,
    updateDeal: updateDealMutation.mutate,
    createActivity: createActivityMutation.mutate,
    updateActivity: updateActivityMutation.mutate,
    
    // Mutation states
    isCreatingLead: createLeadMutation.isPending,
    isUpdatingLead: updateLeadMutation.isPending,
    isCreatingDeal: createDealMutation.isPending,
    isUpdatingDeal: updateDealMutation.isPending,
    isCreatingActivity: createActivityMutation.isPending,
    isUpdatingActivity: updateActivityMutation.isPending,
    
    // Sales Rep
    createSalesRep: createSalesRepMutation.mutate,
    isCreatingSalesRep: createSalesRepMutation.isPending
  };
};