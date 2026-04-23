// Unified Customer Data Hook - Single source of truth for customer/lead data
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';
import type { 
  UnifiedCustomer, 
  CustomerFilters, 
  CustomerMetrics, 
  CustomerPayload,
  SyncStatus 
} from '../types/unified';
import {
  fetchCRMClientsAsUnified,
  fetchSalesLeadsAsUnified,
  detectDuplicates,
  mergeDuplicateCustomers,
  transformCRMClientToUnified
} from '../integrations/crmIntegration';

export const useUnifiedCustomerData = () => {
  const { activeWorkspace } = useWorkspace();
  const [customers, setCustomers] = useState<UnifiedCustomer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<UnifiedCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [metrics, setMetrics] = useState<CustomerMetrics | null>(null);

  // Fetch and unify customer data from both CRM and Sales systems
  const fetchUnifiedCustomers = useCallback(async () => {
    if (!activeWorkspace?.id) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch from both systems in parallel
      const [crmCustomers, salesCustomers] = await Promise.all([
        fetchCRMClientsAsUnified(activeWorkspace.id),
        fetchSalesLeadsAsUnified(activeWorkspace.id)
      ]);

      // Combine all customers
      const allCustomers = [...crmCustomers, ...salesCustomers];

      // Detect and merge duplicates
      const duplicateGroups = detectDuplicates(allCustomers);
      const mergedCustomers: UnifiedCustomer[] = [];
      const processedIds = new Set<string>();

      duplicateGroups.forEach(group => {
        const merged = mergeDuplicateCustomers(group);
        mergedCustomers.push(merged);
        group.forEach(customer => processedIds.add(customer.id));
      });

      // Add non-duplicate customers
      allCustomers.forEach(customer => {
        if (!processedIds.has(customer.id)) {
          mergedCustomers.push(customer);
        }
      });

      // Sort by last activity
      const sortedCustomers = mergedCustomers.sort((a, b) => 
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );

      setCustomers(sortedCustomers);
      setFilteredCustomers(sortedCustomers);

      // Update sync status
      setSyncStatus({
        last_sync: new Date().toISOString(),
        status: 'synced',
        crm_count: crmCustomers.length,
        sales_count: salesCustomers.length,
        unified_count: sortedCustomers.length,
        conflicts: allCustomers.length - sortedCustomers.length
      });

      // Calculate metrics
      calculateMetrics(sortedCustomers);

    } catch (err) {
      console.error('Error fetching unified customers:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch customers');
      setSyncStatus(prev => prev ? { ...prev, status: 'error', errors: [err instanceof Error ? err.message : 'Unknown error'] } : null);
    } finally {
      setLoading(false);
    }
  }, [activeWorkspace?.id]);

  // Calculate customer metrics
  const calculateMetrics = useCallback((customerList: UnifiedCustomer[]) => {
    if (customerList.length === 0) {
      setMetrics(null);
      return;
    }

    const metrics: CustomerMetrics = {
      total_customers: customerList.length,
      by_lifecycle_stage: {
        visitor: 0,
        lead: 0,
        prospect: 0,
        qualified: 0,
        proposal: 0,
        negotiation: 0,
        customer: 0,
        advocate: 0,
        churned: 0
      },
      by_temperature: { cold: 0, warm: 0, hot: 0 },
      by_source: {},
      average_score: 0,
      total_value: 0,
      conversion_rates: {
        lead_to_prospect: 0,
        prospect_to_customer: 0,
        overall_conversion: 0
      },
      engagement_metrics: {
        last_30_days: 0,
        avg_time_to_convert: 0,
        most_active_sources: []
      }
    };

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    customerList.forEach(customer => {
      // Lifecycle stage counts
      metrics.by_lifecycle_stage[customer.lifecycle_stage as keyof typeof metrics.by_lifecycle_stage] = 
        (metrics.by_lifecycle_stage[customer.lifecycle_stage as keyof typeof metrics.by_lifecycle_stage] || 0) + 1;

      // Temperature counts
      metrics.by_temperature[customer.temperature]++;

      // Source counts
      metrics.by_source[customer.source] = (metrics.by_source[customer.source] || 0) + 1;

      // Total value
      metrics.total_value += customer.value;

      // Recent engagement
      if (customer.last_contacted && new Date(customer.last_contacted) > thirtyDaysAgo) {
        metrics.engagement_metrics.last_30_days++;
      }
    });

    // Average score
    metrics.average_score = customerList.reduce((sum, c) => sum + c.score, 0) / customerList.length;

    // Conversion rates
    const leads = customerList.filter(c => c.lifecycle_stage === 'lead').length;
    const prospects = customerList.filter(c => c.lifecycle_stage === 'prospect').length;
    const customers = customerList.filter(c => c.lifecycle_stage === 'customer').length;

    if (leads > 0) {
      metrics.conversion_rates.lead_to_prospect = (prospects / (leads + prospects)) * 100;
      metrics.conversion_rates.overall_conversion = (customers / customerList.length) * 100;
    }

    if (prospects > 0) {
      metrics.conversion_rates.prospect_to_customer = (customers / (prospects + customers)) * 100;
    }

    // Most active sources
    metrics.engagement_metrics.most_active_sources = Object.entries(metrics.by_source)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([source]) => source);

    setMetrics(metrics);
  }, []);

  // Filter customers based on criteria
  const filterCustomers = useCallback((filters: CustomerFilters) => {
    let filtered = [...customers];

    if (filters.lifecycle_stage?.length) {
      filtered = filtered.filter(c => filters.lifecycle_stage!.includes(c.lifecycle_stage as any));
    }

    if (filters.temperature?.length) {
      filtered = filtered.filter(c => filters.temperature!.includes(c.temperature));
    }

    if (filters.assigned_to?.length) {
      filtered = filtered.filter(c => c.assigned_to && filters.assigned_to!.includes(c.assigned_to));
    }

    if (filters.tags?.length) {
      filtered = filtered.filter(c => 
        filters.tags!.some(tag => c.tags.includes(tag))
      );
    }

    if (filters.source?.length) {
      filtered = filtered.filter(c => filters.source!.includes(c.source));
    }

    if (filters.score_range) {
      filtered = filtered.filter(c => 
        c.score >= filters.score_range!.min && c.score <= filters.score_range!.max
      );
    }

    if (filters.value_range) {
      filtered = filtered.filter(c => 
        c.value >= filters.value_range!.min && c.value <= filters.value_range!.max
      );
    }

    if (filters.search_query) {
      const query = filters.search_query.toLowerCase();
      filtered = filtered.filter(c => 
        c.name.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        (c.company && c.company.toLowerCase().includes(query)) ||
        c.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    setFilteredCustomers(filtered);
    calculateMetrics(filtered);
  }, [customers, calculateMetrics]);

  // Create new customer (routes to appropriate system)
  const createCustomer = async (customerData: CustomerPayload): Promise<UnifiedCustomer> => {
    if (!activeWorkspace?.id) throw new Error('No workspace selected');

    try {
      // Create in sales system first (primary system)
      const { data: leadData, error: leadError } = await supabase
        .from('sales_leads')
        .insert({
          workspace_id: activeWorkspace.id,
          name: customerData.name,
          email: customerData.email,
          phone: customerData.phone,
          company: customerData.company,
          title: customerData.title,
          source: customerData.source,
          temperature: customerData.temperature || 'cold',
          score: 50, // default score
          ai_score: 0,
          probability: 15, // default for new leads
          value: customerData.value || 0,
          assigned_to: customerData.assigned_to,
          tags: customerData.tags || [],
          lead_data: customerData.lead_data || {},
          enrichment_data: {},
          engagement_history: [],
          status: 'active'
        })
        .select()
        .single();

      if (leadError) throw leadError;

      // Also create in CRM system for complete customer view
      const { error: crmError } = await supabase
        .from('crm_master_clients')
        .insert({
          workspace_id: activeWorkspace.id,
          company_name: customerData.company || customerData.name,
          primary_contact_name: customerData.name,
          primary_contact_email: customerData.email,
          primary_contact_phone: customerData.phone,
          lifecycle_stage: customerData.lifecycle_stage || 'lead',
          priority: customerData.priority || 'medium',
          source: customerData.source,
          assigned_to: customerData.assigned_to,
          tags: customerData.tags || [],
          annual_revenue: customerData.annual_revenue,
          address: customerData.address,
          country: customerData.country,
          client_data: customerData.lead_data || {},
          enrichment_data: {},
          engagement_history: [],
          status: 'active',
          is_active: true,
          created_by: activeWorkspace.id
        });

      // CRM creation is non-critical, log error but don't fail
      if (crmError) {
        console.warn('Failed to create CRM record:', crmError);
      }

      // Refresh data to get the new unified customer
      await fetchUnifiedCustomers();

      // Find and return the created customer
      const newCustomer = customers.find(c => 
        c.email === customerData.email && c.data_source === 'sales'
      );

      if (!newCustomer) throw new Error('Failed to retrieve created customer');

      toast.success('Customer created successfully');
      return newCustomer;

    } catch (error) {
      console.error('Error creating customer:', error);
      toast.error('Failed to create customer');
      throw error;
    }
  };

  // Update customer (routes to appropriate system)
  const updateCustomer = async (customerId: string, updates: Partial<CustomerPayload>): Promise<UnifiedCustomer> => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) throw new Error('Customer not found');

    try {
      // Update in the source system
      if (customer.data_source === 'sales' || customer.sales_lead_id) {
        const updateData: any = {};
        if (updates.name) updateData.name = updates.name;
        if (updates.email) updateData.email = updates.email;
        if (updates.phone) updateData.phone = updates.phone;
        if (updates.company) updateData.company = updates.company;
        if (updates.title) updateData.title = updates.title;
        if (updates.source) updateData.source = updates.source;
        if (updates.temperature) updateData.temperature = updates.temperature;
        if (updates.value !== undefined) updateData.value = updates.value;
        if (updates.assigned_to) updateData.assigned_to = updates.assigned_to;
        if (updates.tags) updateData.tags = updates.tags;

        const { error } = await supabase
          .from('sales_leads')
          .update(updateData)
          .eq('id', customer.sales_lead_id || customer.id);

        if (error) throw error;
      }

      if (customer.data_source === 'crm' || customer.crm_client_id) {
        const updateData: any = {};
        if (updates.name || updates.company) updateData.company_name = updates.company || updates.name;
        if (updates.name) updateData.primary_contact_name = updates.name;
        if (updates.email) updateData.primary_contact_email = updates.email;
        if (updates.phone) updateData.primary_contact_phone = updates.phone;
        if (updates.lifecycle_stage) updateData.lifecycle_stage = updates.lifecycle_stage;
        if (updates.assigned_to) updateData.assigned_to = updates.assigned_to;
        if (updates.tags) updateData.tags = updates.tags;
        if (updates.annual_revenue) updateData.annual_revenue = updates.annual_revenue;
        if (updates.address) updateData.address = updates.address;
        if (updates.country) updateData.country = updates.country;

        const { error } = await supabase
          .from('crm_master_clients')
          .update(updateData)
          .eq('id', customer.crm_client_id || customer.id);

        if (error) throw error;
      }

      // Refresh data
      await fetchUnifiedCustomers();

      const updatedCustomer = customers.find(c => c.id === customerId);
      if (!updatedCustomer) throw new Error('Failed to retrieve updated customer');

      toast.success('Customer updated successfully');
      return updatedCustomer;

    } catch (error) {
      console.error('Error updating customer:', error);
      toast.error('Failed to update customer');
      throw error;
    }
  };

  // Delete customer (from both systems if unified)
  const deleteCustomer = async (customerId: string): Promise<void> => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) throw new Error('Customer not found');

    try {
      // Delete from source systems
      if (customer.sales_lead_id) {
        await supabase
          .from('sales_leads')
          .delete()
          .eq('id', customer.sales_lead_id);
      }

      if (customer.crm_client_id) {
        await supabase
          .from('crm_master_clients')
          .update({ is_active: false })
          .eq('id', customer.crm_client_id);
      }

      // If not unified, delete directly
      if (customer.data_source === 'sales') {
        await supabase
          .from('sales_leads')
          .delete()
          .eq('id', customer.id);
      } else if (customer.data_source === 'crm') {
        await supabase
          .from('crm_master_clients')
          .update({ is_active: false })
          .eq('id', customer.id);
      }

      // Refresh data
      await fetchUnifiedCustomers();
      toast.success('Customer deleted successfully');

    } catch (error) {
      console.error('Error deleting customer:', error);
      toast.error('Failed to delete customer');
      throw error;
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchUnifiedCustomers();
  }, [fetchUnifiedCustomers]);

  return {
    customers: filteredCustomers,
    allCustomers: customers,
    loading,
    error,
    syncStatus,
    metrics,
    
    // Actions
    fetchUnifiedCustomers,
    filterCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    
    // Utils
    refreshData: fetchUnifiedCustomers,
  };
};