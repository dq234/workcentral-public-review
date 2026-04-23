import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface MigrationResult {
  customerId: string;
  success: boolean;
  userId?: string;
  workspaceId?: string;
  migrationId?: string;
  email?: string;
  businessName?: string;
  error?: string;
}

interface MigrationSummary {
  total: number;
  successful: number;
  failed: number;
}

interface CustomerMigration {
  id: string;
  customer_id: string;
  user_id: string;
  workspace_id: string;
  migration_status: string;
  saas_tier: string;
  onboarding_step: number;
  trial_ends_at: string;
  migration_data: any;
  created_at: string;
  updated_at: string;
}

interface OnboardingStep {
  id: string;
  migration_id: string;
  step_name: string;
  step_status: string;
  completed_at?: string;
  step_data: any;
  created_at: string;
}

export const useCustomerMigration = () => {
  const [loading, setLoading] = useState(false);
  const [migrating, setMigrating] = useState(false);

  const migrateCustomers = async (customerIds: string[], migrationTier: string = 'trial') => {
    setMigrating(true);
    try {
      const { data, error } = await supabase.functions.invoke('customer-migration', {
        body: {
          action: 'migrate_customers',
          data: { customerIds, migrationTier }
        }
      });

      if (error) throw error;

      const { results, summary }: { results: MigrationResult[], summary: MigrationSummary } = data;
      
      toast.success(`Migration completed! ${summary.successful}/${summary.total} customers migrated successfully`);
      
      if (summary.failed > 0) {
        const failedCustomers = results.filter(r => !r.success);
        console.warn('Failed migrations:', failedCustomers);
        toast.warning(`${summary.failed} customers failed to migrate. Check console for details.`);
      }

      return { success: true, results, summary };
    } catch (error) {
      console.error('Migration error:', error);
      toast.error('Failed to migrate customers');
      return { success: false, error: error.message };
    } finally {
      setMigrating(false);
    }
  };

  const updateOnboardingStep = async (
    migrationId: string, 
    stepName: string, 
    stepStatus: string, 
    stepData?: any
  ) => {
    try {
      const { error } = await supabase.functions.invoke('customer-migration', {
        body: {
          action: 'update_onboarding',
          data: { migrationId, stepName, stepStatus, stepData }
        }
      });

      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error updating onboarding step:', error);
      return { success: false, error: error.message };
    }
  };

  const completeMigration = async (migrationId: string) => {
    try {
      const { error } = await supabase.functions.invoke('customer-migration', {
        body: {
          action: 'complete_migration',
          data: { migrationId }
        }
      });

      if (error) throw error;
      toast.success('Customer migration completed successfully!');
      return { success: true };
    } catch (error) {
      console.error('Error completing migration:', error);
      toast.error('Failed to complete migration');
      return { success: false, error: error.message };
    }
  };

  const getCustomerMigrations = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('customer_migrations')
        .select(`
          *,
          customer:customers(business_name, contact_person, email),
          onboarding_steps:customer_onboarding(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching migrations:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const getOnboardingProgress = async (migrationId: string) => {
    try {
      const { data, error } = await supabase
        .from('customer_onboarding')
        .select('*')
        .eq('migration_id', migrationId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error fetching onboarding progress:', error);
      return { success: false, error: error.message };
    }
  };

  return {
    loading,
    migrating,
    migrateCustomers,
    updateOnboardingStep,
    completeMigration,
    getCustomerMigrations,
    getOnboardingProgress
  };
};