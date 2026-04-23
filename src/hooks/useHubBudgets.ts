import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { HubBudget, BudgetComparison } from '@/types/hub-operations';
import { toast } from 'sonner';

export const useHubBudgets = () => {
  const queryClient = useQueryClient();

  // Get budgets
  const getBudgets = (coworkingSpaceId?: string, year?: number) => {
    return useQuery({
      queryKey: ['hub-budgets', coworkingSpaceId, year],
      queryFn: async () => {
        let query = supabase
          .from('hub_budgets')
          .select('*')
          .order('budget_year', { ascending: false })
          .order('budget_month', { ascending: true });

        if (coworkingSpaceId) {
          query = query.eq('coworking_space_id', coworkingSpaceId);
        }
        if (year) {
          query = query.eq('budget_year', year);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data as HubBudget[];
      },
    });
  };

  // Create or update budget
  const upsertBudget = useMutation({
    mutationFn: async (budget: Partial<HubBudget>) => {
      const { data, error } = await supabase
        .from('hub_budgets')
        .upsert({
          coworking_space_id: budget.coworking_space_id!,
          budget_year: budget.budget_year!,
          budget_month: budget.budget_month,
          workspace_id: budget.workspace_id,
          nepa_budget_ngn: budget.nepa_budget_ngn || 0,
          diesel_budget_ngn: budget.diesel_budget_ngn || 0,
          petrol_budget_ngn: budget.petrol_budget_ngn || 0,
          internet_budget_ngn: budget.internet_budget_ngn || 0,
          water_budget_ngn: budget.water_budget_ngn || 0,
          maintenance_budget_ngn: budget.maintenance_budget_ngn || 0,
          security_budget_ngn: budget.security_budget_ngn || 0,
          other_budget_ngn: budget.other_budget_ngn || 0,
          notes: budget.notes,
        } as any, {
          onConflict: 'coworking_space_id,budget_year,budget_month'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hub-budgets'] });
      toast.success('Budget saved successfully');
    },
    onError: (error: Error) => {
      toast.error('Failed to save budget', { description: error.message });
    },
  });

  // Calculate budget vs actual comparison
  const getBudgetVsActual = (
    coworkingSpaceId: string,
    year: number,
    month?: number
  ) => {
    return useQuery({
      queryKey: ['hub-budget-comparison', coworkingSpaceId, year, month],
      queryFn: async () => {
        // Get budget
        let budgetQuery = supabase
          .from('hub_budgets')
          .select('*')
          .eq('coworking_space_id', coworkingSpaceId)
          .eq('budget_year', year);
        
        if (month) {
          budgetQuery = budgetQuery.eq('budget_month', month);
        } else {
          budgetQuery = budgetQuery.is('budget_month', null);
        }

        const { data: budgetData } = await budgetQuery.maybeSingle();

        // Get actual spending from daily operations
        const startDate = month 
          ? `${year}-${String(month).padStart(2, '0')}-01`
          : `${year}-01-01`;
        const endDate = month
          ? `${year}-${String(month).padStart(2, '0')}-31`
          : `${year}-12-31`;

        const { data: opsData } = await supabase
          .from('hub_daily_operations')
          .select('nepa_purchase_amount_ngn, diesel_purchase_amount_ngn, petrol_purchase_amount_ngn, water_purchase_amount_ngn')
          .eq('coworking_space_id', coworkingSpaceId)
          .gte('log_date', startDate)
          .lte('log_date', endDate);

        // Get maintenance costs
        const { data: maintenanceData } = await supabase
          .from('hub_maintenance_requests')
          .select('actual_cost_ngn')
          .eq('coworking_space_id', coworkingSpaceId)
          .gte('reported_at', startDate)
          .lte('reported_at', endDate);

        // Calculate actuals
        const actuals = {
          nepa: opsData?.reduce((sum, op) => sum + (op.nepa_purchase_amount_ngn || 0), 0) || 0,
          diesel: opsData?.reduce((sum, op) => sum + (op.diesel_purchase_amount_ngn || 0), 0) || 0,
          petrol: opsData?.reduce((sum, op) => sum + (op.petrol_purchase_amount_ngn || 0), 0) || 0,
          water: opsData?.reduce((sum, op) => sum + (op.water_purchase_amount_ngn || 0), 0) || 0,
          maintenance: maintenanceData?.reduce((sum, m) => sum + (m.actual_cost_ngn || 0), 0) || 0,
        };

        // Build comparison
        const comparisons: BudgetComparison[] = [
          {
            category: 'NEPA/Power',
            budgeted: budgetData?.nepa_budget_ngn || 0,
            actual: actuals.nepa,
            variance: (budgetData?.nepa_budget_ngn || 0) - actuals.nepa,
            variancePercent: budgetData?.nepa_budget_ngn 
              ? ((budgetData.nepa_budget_ngn - actuals.nepa) / budgetData.nepa_budget_ngn) * 100 
              : 0,
          },
          {
            category: 'Diesel',
            budgeted: budgetData?.diesel_budget_ngn || 0,
            actual: actuals.diesel,
            variance: (budgetData?.diesel_budget_ngn || 0) - actuals.diesel,
            variancePercent: budgetData?.diesel_budget_ngn 
              ? ((budgetData.diesel_budget_ngn - actuals.diesel) / budgetData.diesel_budget_ngn) * 100 
              : 0,
          },
          {
            category: 'Petrol',
            budgeted: budgetData?.petrol_budget_ngn || 0,
            actual: actuals.petrol,
            variance: (budgetData?.petrol_budget_ngn || 0) - actuals.petrol,
            variancePercent: budgetData?.petrol_budget_ngn 
              ? ((budgetData.petrol_budget_ngn - actuals.petrol) / budgetData.petrol_budget_ngn) * 100 
              : 0,
          },
          {
            category: 'Water',
            budgeted: budgetData?.water_budget_ngn || 0,
            actual: actuals.water,
            variance: (budgetData?.water_budget_ngn || 0) - actuals.water,
            variancePercent: budgetData?.water_budget_ngn 
              ? ((budgetData.water_budget_ngn - actuals.water) / budgetData.water_budget_ngn) * 100 
              : 0,
          },
          {
            category: 'Maintenance',
            budgeted: budgetData?.maintenance_budget_ngn || 0,
            actual: actuals.maintenance,
            variance: (budgetData?.maintenance_budget_ngn || 0) - actuals.maintenance,
            variancePercent: budgetData?.maintenance_budget_ngn 
              ? ((budgetData.maintenance_budget_ngn - actuals.maintenance) / budgetData.maintenance_budget_ngn) * 100 
              : 0,
          },
        ];

        const totalBudgeted = comparisons.reduce((sum, c) => sum + c.budgeted, 0);
        const totalActual = comparisons.reduce((sum, c) => sum + c.actual, 0);

        return {
          comparisons,
          totalBudgeted,
          totalActual,
          totalVariance: totalBudgeted - totalActual,
          totalVariancePercent: totalBudgeted ? ((totalBudgeted - totalActual) / totalBudgeted) * 100 : 0,
        };
      },
      enabled: !!coworkingSpaceId && !!year,
    });
  };

  return {
    getBudgets,
    upsertBudget,
    getBudgetVsActual,
  };
};
