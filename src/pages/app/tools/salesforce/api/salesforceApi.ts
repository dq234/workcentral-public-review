import { supabase } from '@/integrations/supabase/client';
import { SalesRep, SalesStats, SalesByPeriod, ForecastData } from '../types';

// Real database queries instead of mock data
export const fetchSalesReps = async (userId: string): Promise<SalesRep[]> => {
  try {
    // Get current user's workspace
    const { data: profile } = await supabase
      .from('profiles')
      .select('workspace_id')
      .eq('id', userId)
      .single();
    
    if (!profile?.workspace_id) return [];

    // Fetch sales team members from employees table
    const { data: employees, error } = await supabase
      .from('employees')
      .select(`
        id,
        first_name,
        last_name,
        email,
        phone,
        position,
        department,
        salary,
        created_at,
        updated_at
      `)
      .eq('workspace_id', profile.workspace_id)
      .eq('department', 'Sales');

    if (error) throw error;

    // Transform employee data to SalesRep format
    return (employees || []).map(emp => ({
      id: emp.id,
      name: `${emp.first_name} ${emp.last_name}`,
      email: emp.email,
      phone: emp.phone,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${emp.email}`,
      region: 'Default Region',
      territory: emp.position || 'Sales Representative',
      closed: 0,
      pipeline: 0,
      activity: 0,
      streak: 0,
      status: 'active' as const,
      performance: 'neutral' as const,
      lastActive: new Date().toISOString(),
      quota: emp.salary ? emp.salary * 3 : 200000,
      quotaAttainment: 0,
      commission: 0,
      createdAt: emp.created_at,
      updatedAt: emp.updated_at
    }));
  } catch (error) {
    console.error('Error fetching sales reps:', error);
    return [];
  }
};

export const fetchSalesStats = async (userId: string): Promise<SalesStats> => {
  try {
    // Get current user's workspace
    const { data: profile } = await supabase
      .from('profiles')
      .select('workspace_id')
      .eq('id', userId)
      .single();
    
    if (!profile?.workspace_id) {
      return {
        totalRevenue: 0,
        totalDeals: 0,
        avgDealValue: 0,
        winRate: 0,
        salesCycle: 0,
        openDeals: 0,
        closedDeals: 0,
        forecast: 0,
        conversionRate: 0,
        leadQuality: 0,
        customerLifetimeValue: 0,
        churnRate: 0
      };
    }

    // Fetch deals data
    const { data: deals } = await supabase
      .from('deals')
      .select('*')
      .eq('workspace_id', profile.workspace_id);

    // Fetch leads data
    const { data: leads } = await supabase
      .from('sales_leads')
      .select('*')
      .eq('workspace_id', profile.workspace_id);

    const totalDeals = deals?.length || 0;
    const openDeals = deals?.filter(d => d.status !== 'won' && d.status !== 'lost').length || 0;
    const closedDeals = deals?.filter(d => d.status === 'won' || d.status === 'lost').length || 0;
    const wonDeals = deals?.filter(d => d.status === 'won').length || 0;
    const totalRevenue = deals?.filter(d => d.status === 'won').reduce((sum, d) => sum + (d.value || 0), 0) || 0;
    const avgDealValue = wonDeals > 0 ? totalRevenue / wonDeals : 0;
    const winRate = closedDeals > 0 ? (wonDeals / closedDeals) * 100 : 0;
    
    const totalLeads = leads?.length || 0;
    const convertedLeads = leads?.filter(l => l.status === 'converted').length || 0;
    const conversionRate = totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0;
    
    const avgLeadScore = totalLeads > 0 ? (leads?.reduce((sum, l) => sum + (l.lead_score || 0), 0) || 0) / totalLeads : 0;

    return {
      totalRevenue,
      totalDeals,
      avgDealValue,
      winRate,
      salesCycle: 30, // Default 30 days
      openDeals,
      closedDeals,
      forecast: totalRevenue * 1.35, // 35% growth forecast
      conversionRate,
      leadQuality: avgLeadScore,
      customerLifetimeValue: avgDealValue * 2.5,
      churnRate: 8.5
    };
  } catch (error) {
    console.error('Error fetching sales stats:', error);
    return {
      totalRevenue: 0,
      totalDeals: 0,
      avgDealValue: 0,
      winRate: 0,
      salesCycle: 0,
      openDeals: 0,
      closedDeals: 0,
      forecast: 0,
      conversionRate: 0,
      leadQuality: 0,
      customerLifetimeValue: 0,
      churnRate: 0
    };
  }
};

export const fetchSalesByPeriod = async (userId: string): Promise<SalesByPeriod[]> => {
  try {
    // Get current user's workspace
    const { data: profile } = await supabase
      .from('profiles')
      .select('workspace_id')
      .eq('id', userId)
      .single();
    
    if (!profile?.workspace_id) return [];

    // Fetch deals with date grouping
    const { data: deals } = await supabase
      .from('deals')
      .select('value, created_at, status')
      .eq('workspace_id', profile.workspace_id)
      .eq('status', 'won')
      .gte('created_at', new Date(new Date().getFullYear(), 0, 1).toISOString()) // Current year
      .order('created_at');

    if (!deals) return [];

    // Group by month
    const monthlyData: { [key: string]: { revenue: number; deals: number } } = {};
    
    deals.forEach(deal => {
      const month = new Date(deal.created_at).toLocaleString('default', { month: 'short' });
      if (!monthlyData[month]) {
        monthlyData[month] = { revenue: 0, deals: 0 };
      }
      monthlyData[month].revenue += deal.value || 0;
      monthlyData[month].deals += 1;
    });

    // Convert to array format
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return months.map(month => ({
      period: month,
      revenue: monthlyData[month]?.revenue || 0,
      targetValue: 85000, // Default target
      deals: monthlyData[month]?.deals || 0,
      conversion: 0.25 // Default conversion rate
    }));
  } catch (error) {
    console.error('Error fetching sales by period:', error);
    return [];
  }
};

export const fetchForecastData = async (userId: string): Promise<ForecastData[]> => {
  try {
    // Get current user's workspace
    const { data: profile } = await supabase
      .from('profiles')
      .select('workspace_id')
      .eq('id', userId)
      .single();
    
    if (!profile?.workspace_id) return [];

    // Fetch pipeline deals for forecasting
    const { data: deals } = await supabase
      .from('deals')
      .select('value, expected_close_date, stage, status')
      .eq('workspace_id', profile.workspace_id)
      .in('status', ['open', 'won'])
      .not('expected_close_date', 'is', null);

    if (!deals) return [];

    // Group by month of expected close date
    const monthlyForecast: { [key: string]: { target: number; forecast: number; actual: number } } = {};
    
    deals.forEach(deal => {
      const month = new Date(deal.expected_close_date).toLocaleString('default', { month: 'short' });
      if (!monthlyForecast[month]) {
        monthlyForecast[month] = { target: 85000, forecast: 0, actual: 0 };
      }
      
      if (deal.status === 'won') {
        monthlyForecast[month].actual += deal.value || 0;
      } else {
        // Weight forecast by stage probability
        const stageProbability = getStageProbability(deal.stage);
        monthlyForecast[month].forecast += (deal.value || 0) * (stageProbability / 100);
      }
    });

    // Convert to array format
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return months.map(month => ({
      month,
      target: monthlyForecast[month]?.target || 85000,
      forecast: monthlyForecast[month]?.forecast || 0,
      actual: monthlyForecast[month]?.actual || 0,
      probability: 75, // Default probability
      bestCase: (monthlyForecast[month]?.forecast || 0) * 1.2,
      worstCase: (monthlyForecast[month]?.forecast || 0) * 0.8
    }));
  } catch (error) {
    console.error('Error fetching forecast data:', error);
    return [];
  }
};

// Helper function to get stage probability
function getStageProbability(stage: string): number {
  const stageProbabilities: { [key: string]: number } = {
    'Prospecting': 10,
    'Qualification': 25,
    'Proposal': 50,
    'Negotiation': 75,
    'Closed Won': 100
  };
  return stageProbabilities[stage] || 25;
}

export const updateSalesRep = async (userId: string, salesRep: SalesRep): Promise<SalesRep> => {
  try {
    // Update employee record
    const { data, error } = await supabase
      .from('employees')
      .update({
        first_name: salesRep.name.split(' ')[0],
        last_name: salesRep.name.split(' ').slice(1).join(' '),
        email: salesRep.email,
        phone: salesRep.phone,
        position: salesRep.territory,
        updated_at: new Date().toISOString()
      })
      .eq('id', salesRep.id)
      .select()
      .single();

    if (error) throw error;
    return salesRep;
  } catch (error) {
    console.error('Error updating sales rep:', error);
    throw error;
  }
};

// New functions for CRUD operations
export const fetchLeads = async (workspaceId: string) => {
  const { data, error } = await supabase
    .from('sales_leads')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

export const createLead = async (lead: any, workspaceId: string) => {
  const { data, error } = await supabase
    .from('sales_leads')
    .insert({ ...lead, workspace_id: workspaceId })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateLead = async (leadId: string, updates: any) => {
  const { data, error } = await supabase
    .from('sales_leads')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', leadId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const fetchDeals = async (workspaceId: string) => {
  const { data, error } = await supabase
    .from('deals')
    .select(`
      *,
      crm_contacts(first_name, last_name, email),
      crm_accounts(name as account_name)
    `)
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

export const createDeal = async (deal: any, workspaceId: string) => {
  const { data, error } = await supabase
    .from('deals')
    .insert({ ...deal, workspace_id: workspaceId })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateDeal = async (dealId: string, updates: any) => {
  const { data, error } = await supabase
    .from('deals')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', dealId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const fetchActivities = async (workspaceId: string) => {
  const { data, error } = await supabase
    .from('sales_activities')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

export const createActivity = async (activity: any, workspaceId: string) => {
  const { data, error } = await supabase
    .from('sales_activities')
    .insert({ ...activity, workspace_id: workspaceId })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateActivity = async (activityId: string, updates: any) => {
  const { data, error } = await supabase
    .from('sales_activities')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', activityId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Sales Rep Creation - Direct method without HR module
export const createSalesRep = async (salesRepData: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position?: string;
  territory?: string;
  quota?: number;
  workspaceId: string;
}) => {
  try {
    const { data, error } = await supabase
      .from('employees')
      .insert({
        first_name: salesRepData.firstName,
        last_name: salesRepData.lastName,
        email: salesRepData.email,
        phone: salesRepData.phone,
        position: salesRepData.position || 'Sales Representative',
        department: 'Sales',
        workspace_id: salesRepData.workspaceId,
        hire_date: new Date().toISOString().split('T')[0],
        salary: salesRepData.quota ? salesRepData.quota / 3 : 70000, // Reverse calculate from quota
        employment_status: 'full_time',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating sales rep:', error);
    throw error;
  }
};

export const deleteSalesRep = async (salesRepId: string) => {
  try {
    const { error } = await supabase
      .from('employees')
      .update({ employment_status: 'terminated' })
      .eq('id', salesRepId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deactivating sales rep:', error);
    throw error;
  }
};