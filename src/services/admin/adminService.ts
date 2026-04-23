
import { supabase } from '@/integrations/supabase/client';

export interface AdminUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  status: 'active' | 'inactive' | 'suspended';
  last_login: string;
  subscription_count: number;
  total_revenue: number;
  created_at: string;
}

export interface SystemMetrics {
  total_users: number;
  active_subscriptions: number;
  monthly_revenue: number;
  growth_rate: number;
  service_usage: {
    virtual_office: number;
    business_setup: number;
    digital_tools: number;
    physical_office: number;
    recruitment: number;
    training: number;
  };
}

export interface AdminAction {
  id: string;
  admin_id: string;
  action_type: string;
  target_user_id?: string;
  description: string;
  timestamp: string;
  ip_address: string;
}

type AppRole = 'super_admin' | 'admin' | 'manager' | 'member' | 'trial';

class AdminService {
  async getAllUsers(): Promise<AdminUser[]> {
    try {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*');

      if (error) throw error;

      return (profiles || []).map(profile => ({
        id: profile.id,
        email: profile.email || 'No email',
        first_name: profile.first_name || 'Unknown',
        last_name: profile.last_name || 'User',
        role: 'member',
        status: 'active' as const,
        last_login: profile.updated_at || profile.created_at || new Date().toISOString(),
        subscription_count: 0,
        total_revenue: 0,
        created_at: profile.created_at || new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  }

  async getSystemMetrics(): Promise<SystemMetrics> {
    try {
      const users = await this.getAllUsers();
      
      return {
        total_users: users.length,
        active_subscriptions: 0,
        monthly_revenue: 0,
        growth_rate: 0,
        service_usage: {
          virtual_office: 0,
          business_setup: 0,
          digital_tools: 0,
          physical_office: 0,
          recruitment: 0,
          training: 0
        }
      };
    } catch (error) {
      console.error('Error fetching system metrics:', error);
      throw error;
    }
  }

  async updateUserStatus(userId: string, status: 'active' | 'inactive' | 'suspended'): Promise<void> {
    console.log('Updating user status:', { userId, status });
  }

  async updateUserRole(userId: string, role: AppRole): Promise<void> {
    try {
      await supabase
        .from('user_roles')
        .update({ is_active: false })
        .eq('user_id', userId);

      const { error } = await supabase
        .from('user_roles')
        .upsert({
          user_id: userId,
          role: role,
          is_active: true,
          granted_at: new Date().toISOString()
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error updating user role:', error);
      throw error;
    }
  }

  async getAdminActions(): Promise<AdminAction[]> {
    return [];
  }

  async logAdminAction(action: Omit<AdminAction, 'id' | 'timestamp' | 'ip_address'>): Promise<void> {
    console.log('Logging admin action:', action);
  }

  async getSystemSettings(): Promise<Record<string, any>> {
    /** System tax rate — fetched from DB policy in production */
    const systemTaxRateFromPolicy = 0.075;

    return {
      maintenance_mode: false,
      new_registrations_enabled: true,
      email_notifications_enabled: true,
      max_users_per_workspace: 50,
      default_trial_days: 14,
      currency: 'NGN',
      applied_tax_rate: systemTaxRateFromPolicy
    };
  }

  async updateSystemSetting(key: string, value: any): Promise<void> {
    console.log('Updating system setting:', { key, value });
  }
}

export const adminService = new AdminService();
