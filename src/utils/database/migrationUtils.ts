
import { supabase } from '@/integrations/supabase/client';
import { DEFAULT_BILLING_PLANS } from '@/services/subscriptionConstants';

export const migrationUtils = {
  async ensureBillingPlansExist(): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('Checking if billing plans exist...');
      
      // Check if billing plans table exists and has data
      const { data: existingPlans, error: selectError } = await supabase
        .from('billing_plans')
        .select('id, name')
        .limit(1);

      if (selectError) {
        console.error('Error checking billing plans:', selectError);
        return { success: false, error: selectError.message };
      }

      // If no plans exist, insert the default ones
      if (!existingPlans || existingPlans.length === 0) {
        console.log('No billing plans found, inserting defaults...');
        
        const { error: insertError } = await supabase
          .from('billing_plans')
          .insert(DEFAULT_BILLING_PLANS);

        if (insertError) {
          console.error('Error inserting billing plans:', insertError);
          return { success: false, error: insertError.message };
        }
        
        console.log('Successfully inserted default billing plans');
      } else {
        console.log('Billing plans already exist');
      }

      return { success: true };
    } catch (error) {
      console.error('Error in ensureBillingPlansExist:', error);
      return { success: false, error: String(error) };
    }
  },

  async ensureUserSubscriptionExists(userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Check if user already has a subscription
      const { data: existingSubscription, error: selectError } = await supabase
        .from('user_subscriptions')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (selectError && selectError.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Error checking user subscription:', selectError);
        return { success: false, error: selectError.message };
      }

      // If no subscription exists, create a free trial
      if (!existingSubscription) {
        console.log('Creating free trial subscription for user:', userId);
        
        const currentPeriodStart = new Date();
        const currentPeriodEnd = new Date();
        currentPeriodEnd.setDate(currentPeriodEnd.getDate() + 30); // 30 days trial

        const { error: insertError } = await supabase
          .from('user_subscriptions')
          .insert({
            user_id: userId,
            billing_plan_id: '550e8400-e29b-41d4-a716-446655440001', // Free Trial UUID
            status: 'active',
            current_period_start: currentPeriodStart.toISOString(),
            current_period_end: currentPeriodEnd.toISOString(),
            cancel_at_period_end: false
          });

        if (insertError) {
          console.error('Error creating user subscription:', insertError);
          return { success: false, error: insertError.message };
        }
        
        console.log('Successfully created free trial subscription');
      }

      return { success: true };
    } catch (error) {
      console.error('Error in ensureUserSubscriptionExists:', error);
      return { success: false, error: String(error) };
    }
  }
};
