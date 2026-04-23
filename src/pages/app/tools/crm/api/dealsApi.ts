
import { supabase } from '@/integrations/supabase/client';

// Simple interfaces to avoid circular dependencies
export interface DealData {
  id: string;
  name: string;
  contact_id: string;
  value: number;
  stage: 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost';
  status: 'active' | 'closed';
  expected_close_date?: string;
  notes?: string;
  user_id: string;
  workspace_id?: string;
  created_at: string;
  updated_at?: string;
}

// Export Deal type alias for backward compatibility
export type Deal = DealData;

export interface DealStatsData {
  total: number;
  won: number;
  lost: number;
  pipeline: number;
  totalValue: number;
  totalDeals: number;
  dealsByStage: Record<string, number>;
}

export const fetchDeals = async (
  userId: string,
  workspaceId?: string,
  contactId?: string
): Promise<DealData[]> => {
  let query = supabase
    .from('deals')
    .select('*')
    .eq('user_id', userId);

  if (workspaceId) {
    query = query.eq('workspace_id', workspaceId);
  }

  if (contactId) {
    query = query.eq('contact_id', contactId);
  }

  query = query.order('created_at', { ascending: false });

  const { data, error } = await query;
  if (error) throw error;

  return (data || []).map(row => ({
    id: row.id,
    name: row.name,
    contact_id: row.contact_id,
    value: row.value,
    stage: row.stage as 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost',
    status: row.status as 'active' | 'closed',
    expected_close_date: row.expected_close_date || undefined,
    notes: row.notes || undefined,
    user_id: row.user_id,
    workspace_id: row.workspace_id || undefined,
    created_at: row.created_at,
    updated_at: row.updated_at || undefined,
  }));
};

export const getDealStats = async (
  userId: string,
  workspaceId?: string
): Promise<DealStatsData> => {
  let query = supabase
    .from('deals')
    .select('*')
    .eq('user_id', userId);

  if (workspaceId) {
    query = query.eq('workspace_id', workspaceId);
  }

  const { data, error } = await query;
  if (error) throw error;

  const deals = data || [];
  const totalDeals = deals.length;
  const totalValue = deals.reduce((sum, deal) => sum + (deal.value || 0), 0);
  
  const dealsByStage = deals.reduce((acc, deal) => {
    const stage = deal.stage || 'prospecting';
    acc[stage] = (acc[stage] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const won = dealsByStage['closed_won'] || 0;
  const lost = dealsByStage['closed_lost'] || 0;
  const pipeline = totalDeals - won - lost;

  return {
    total: totalDeals,
    won,
    lost,
    pipeline,
    totalValue,
    totalDeals,
    dealsByStage,
  };
};

export const addDeal = async (
  userId: string,
  workspaceId: string | undefined,
  dealData: Omit<DealData, 'id' | 'created_at' | 'updated_at' | 'user_id' | 'workspace_id'>
): Promise<DealData> => {
  const { data, error } = await supabase
    .from('deals')
    .insert({
      name: dealData.name,
      contact_id: dealData.contact_id,
      value: dealData.value,
      stage: dealData.stage,
      status: dealData.status,
      expected_close_date: dealData.expected_close_date,
      notes: dealData.notes,
      user_id: userId,
      workspace_id: workspaceId,
    })
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    name: data.name,
    contact_id: data.contact_id,
    value: data.value,
    stage: data.stage as 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost',
    status: data.status as 'active' | 'closed',
    expected_close_date: data.expected_close_date || undefined,
    notes: data.notes || undefined,
    user_id: data.user_id,
    workspace_id: data.workspace_id || undefined,
    created_at: data.created_at,
    updated_at: data.updated_at || undefined,
  };
};

export const updateDeal = async (deal: DealData): Promise<DealData> => {
  const { data, error } = await supabase
    .from('deals')
    .update({
      name: deal.name,
      contact_id: deal.contact_id,
      value: deal.value,
      stage: deal.stage,
      status: deal.status,
      expected_close_date: deal.expected_close_date,
      notes: deal.notes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', deal.id)
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    name: data.name,
    contact_id: data.contact_id,
    value: data.value,
    stage: data.stage as 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost',
    status: data.status as 'active' | 'closed',
    expected_close_date: data.expected_close_date || undefined,
    notes: data.notes || undefined,
    user_id: data.user_id,
    workspace_id: data.workspace_id || undefined,
    created_at: data.created_at,
    updated_at: data.updated_at || undefined,
  };
};

export const deleteDeal = async (dealId: string): Promise<void> => {
  const { error } = await supabase
    .from('deals')
    .delete()
    .eq('id', dealId);

  if (error) throw error;
};
