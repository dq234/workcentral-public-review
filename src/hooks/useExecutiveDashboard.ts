import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';

interface ExecutiveMetrics {
  sales: {
    total_revenue: number;
    active_deals: number;
    pipeline_value: number;
    conversion_rate: number;
  };
  finance: {
    total_revenue: number;
    outstanding_invoices: number;
    total_expenses: number;
    net_profit: number;
  };
  hr: {
    total_employees: number;
    active_employees: number;
    departments: number;
  };
  projects: {
    total_projects: number;
    active_projects: number;
    completed_projects: number;
    overdue_projects: number;
  };
  performance_score: number;
}

export const useExecutiveDashboard = () => {
  const { activeWorkspace } = useWorkspace();

  const { data: metrics, isLoading, error } = useQuery({
    queryKey: ['executive-dashboard', activeWorkspace?.id],
    queryFn: async (): Promise<ExecutiveMetrics> => {
      if (!activeWorkspace?.id) {
        throw new Error('No active workspace');
      }

      // Fetch sales metrics
      const { data: salesDeals } = await supabase
        .from('sales_deals')
        .select('value, won, closed_at')
        .eq('workspace_id', activeWorkspace.id);

      // Fetch finance metrics
      const { data: invoices } = await supabase
        .from('finance_invoices')
        .select('total_amount, status')
        .eq('workspace_id', activeWorkspace.id);

      const { data: expenses } = await supabase
        .from('finance_expenses')
        .select('amount, approval_status')
        .eq('workspace_id', activeWorkspace.id);

      // Fetch HR metrics
      const { data: employees } = await supabase
        .from('employees')
        .select('employment_status, department')
        .eq('workspace_id', activeWorkspace.id);

      // Fetch project metrics
      const { data: projects } = await supabase
        .from('projects')
        .select('status, end_date')
        .eq('workspace_id', activeWorkspace.id);

      // Calculate metrics
      const totalSalesRevenue = salesDeals?.reduce((sum, deal) => 
        deal.won ? sum + (deal.value || 0) : sum, 0) || 0;
      
      const activeDeals = salesDeals?.filter(deal => 
        !deal.won && !deal.closed_at).length || 0;
      
      const pipelineValue = salesDeals?.reduce((sum, deal) => 
        !deal.won && !deal.closed_at ? sum + (deal.value || 0) : sum, 0) || 0;
      
      const conversionRate = salesDeals?.length ? 
        (salesDeals.filter(deal => deal.won).length / salesDeals.length) * 100 : 0;

      const totalFinanceRevenue = invoices?.reduce((sum, invoice) => 
        invoice.status === 'paid' ? sum + (invoice.total_amount || 0) : sum, 0) || 0;
      
      const outstandingInvoices = invoices?.filter(invoice => 
        ['sent', 'partially_paid'].includes(invoice.status || '')).length || 0;
      
      const totalExpenses = expenses?.reduce((sum, expense) => 
        expense.approval_status === 'approved' ? sum + (expense.amount || 0) : sum, 0) || 0;

      const totalEmployees = employees?.length || 0;
      const activeEmployees = employees?.filter(emp => 
        ['full_time', 'part_time', 'contract', 'intern'].includes(emp.employment_status || '')).length || 0;
      const departments = new Set(employees?.map(emp => emp.department).filter(Boolean)).size;

      const totalProjects = projects?.length || 0;
      const activeProjects = projects?.filter(proj => proj.status === 'in_progress').length || 0;
      const completedProjects = projects?.filter(proj => proj.status === 'completed').length || 0;
      const overdueProjects = projects?.filter(proj => 
        proj.status === 'in_progress' && proj.end_date && new Date(proj.end_date) < new Date()).length || 0;

      // Calculate performance score
      const salesScore = Math.min(25, conversionRate >= 30 ? 25 : conversionRate >= 20 ? 20 : conversionRate >= 10 ? 15 : 10);
      const financeScore = outstandingInvoices === 0 ? 25 : outstandingInvoices <= 5 ? 20 : outstandingInvoices <= 10 ? 15 : 10;
      const hrScore = activeEmployees >= 50 ? 25 : activeEmployees >= 20 ? 20 : activeEmployees >= 10 ? 15 : 10;
      const projectScore = overdueProjects === 0 ? 25 : overdueProjects <= 2 ? 20 : overdueProjects <= 5 ? 15 : 10;
      
      const performanceScore = Math.max(1, Math.min(100, salesScore + financeScore + hrScore + projectScore));

      return {
        sales: {
          total_revenue: totalSalesRevenue,
          active_deals: activeDeals,
          pipeline_value: pipelineValue,
          conversion_rate: Math.round(conversionRate * 100) / 100
        },
        finance: {
          total_revenue: totalFinanceRevenue,
          outstanding_invoices: outstandingInvoices,
          total_expenses: totalExpenses,
          net_profit: totalFinanceRevenue - totalExpenses
        },
        hr: {
          total_employees: totalEmployees,
          active_employees: activeEmployees,
          departments
        },
        projects: {
          total_projects: totalProjects,
          active_projects: activeProjects,
          completed_projects: completedProjects,
          overdue_projects: overdueProjects
        },
        performance_score: performanceScore
      };
    },
    enabled: !!activeWorkspace?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30 * 60 * 1000 // 30 minutes
  });

  return { metrics, isLoading, error };
};