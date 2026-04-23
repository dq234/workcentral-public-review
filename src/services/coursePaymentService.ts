import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface CoursePaymentRequest {
  courseId: string;
  amount: number;
  currency?: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: 'paystack' | 'flutterwave' | 'stripe';
  discountCode?: string;
}

export interface SubscriptionPaymentRequest {
  planId: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: 'paystack' | 'flutterwave' | 'stripe';
  discountCode?: string;
}

export interface PaymentResponse {
  success: boolean;
  reference?: string;
  redirectUrl?: string;
  message?: string;
  finalAmount?: number;
  discountApplied?: number;
}

export interface DiscountValidation {
  valid: boolean;
  discount_code_id?: string;
  discount_amount?: number;
  final_amount?: number;
  code_name?: string;
  message: string;
}

export const coursePaymentService = {
  // Validate discount code
  async validateDiscountCode(
    code: string, 
    amount: number, 
    applicableType: 'courses' | 'subscriptions' = 'courses'
  ): Promise<DiscountValidation> {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      const { data, error } = await supabase.rpc('validate_discount_code', {
        p_code: code,
        p_user_id: user.user.id,
        p_purchase_amount: amount,
        p_applicable_type: applicableType
      });

      if (error) throw error;
      return data as unknown as DiscountValidation;
    } catch (error: any) {
      console.error('Error validating discount code:', error);
      return {
        valid: false,
        message: error.message || 'Failed to validate discount code'
      };
    }
  },

  // Process course payment
  async processCoursePayment(paymentData: CoursePaymentRequest): Promise<PaymentResponse> {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      let discountValidation: DiscountValidation | null = null;
      let finalAmount = paymentData.amount;

      // Validate discount code if provided
      if (paymentData.discountCode) {
        discountValidation = await this.validateDiscountCode(
          paymentData.discountCode, 
          paymentData.amount, 
          'courses'
        );
        
        if (!discountValidation.valid) {
          return {
            success: false,
            message: discountValidation.message
          };
        }
        
        finalAmount = discountValidation.final_amount || paymentData.amount;
      }

      // Process payment through payment gateway
      const { data, error } = await supabase.functions.invoke('process-payment', {
        body: {
          amount: finalAmount,
          orderId: `course_${paymentData.courseId}_${Date.now()}`,
          orderDescription: `Course payment`,
          customerName: paymentData.customerName,
          customerEmail: paymentData.customerEmail,
          paymentGateway: paymentData.paymentMethod,
          currency: paymentData.currency || 'NGN',
          billingCycle: 'one_time'
        }
      });

      if (error) throw new Error(error.message);

      if (data?.success) {
        // Create payment record
        const { error: paymentError } = await supabase
          .from('course_payments')
          .insert({
            course_id: paymentData.courseId,
            user_id: user.user.id,
            amount: paymentData.amount,
            currency: paymentData.currency || 'NGN',
            payment_method: paymentData.paymentMethod,
            payment_reference: data.reference,
            status: 'pending',
            discount_code_id: discountValidation?.discount_code_id,
            discount_amount: discountValidation?.discount_amount || 0,
            final_amount: finalAmount
          });

        if (paymentError) {
          console.error('Error creating payment record:', paymentError);
        }

        return {
          success: true,
          reference: data.reference,
          redirectUrl: data.redirectUrl,
          finalAmount: finalAmount,
          discountApplied: discountValidation?.discount_amount || 0,
          message: 'Payment initiated successfully'
        };
      } else {
        throw new Error(data?.message || 'Payment initiation failed');
      }
    } catch (error: any) {
      console.error('Error in processCoursePayment:', error);
      return {
        success: false,
        message: error.message || 'Payment processing failed'
      };
    }
  },

  // Process subscription payment
  async processSubscriptionPayment(paymentData: SubscriptionPaymentRequest): Promise<PaymentResponse> {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      // Get subscription plan details
      const { data: plan, error: planError } = await supabase
        .from('course_subscription_plans')
        .select('*')
        .eq('id', paymentData.planId)
        .single();

      if (planError) throw new Error('Subscription plan not found');

      let discountValidation: DiscountValidation | null = null;
      let finalAmount = plan.price;

      // Validate discount code if provided
      if (paymentData.discountCode) {
        discountValidation = await this.validateDiscountCode(
          paymentData.discountCode, 
          plan.price, 
          'subscriptions'
        );
        
        if (!discountValidation.valid) {
          return {
            success: false,
            message: discountValidation.message
          };
        }
        
        finalAmount = discountValidation.final_amount || plan.price;
      }

      // Process payment through payment gateway
      const { data, error } = await supabase.functions.invoke('process-payment', {
        body: {
          amount: finalAmount,
          orderId: `subscription_${paymentData.planId}_${Date.now()}`,
          orderDescription: `${plan.name} subscription`,
          customerName: paymentData.customerName,
          customerEmail: paymentData.customerEmail,
          paymentGateway: paymentData.paymentMethod,
          currency: plan.currency,
          billingCycle: plan.billing_cycle
        }
      });

      if (error) throw new Error(error.message);

      if (data?.success) {
        // Create subscription and billing record
        const currentDate = new Date();
        const periodEnd = new Date(currentDate);
        
        if (plan.billing_cycle === 'monthly') {
          periodEnd.setMonth(periodEnd.getMonth() + 1);
        } else if (plan.billing_cycle === 'quarterly') {
          periodEnd.setMonth(periodEnd.getMonth() + 3);
        } else if (plan.billing_cycle === 'yearly') {
          periodEnd.setFullYear(periodEnd.getFullYear() + 1);
        }

        const { data: subscription, error: subscriptionError } = await supabase
          .from('user_course_subscriptions')
          .insert({
            user_id: user.user.id,
            subscription_plan_id: paymentData.planId,
            status: 'active',
            current_period_start: currentDate.toISOString(),
            current_period_end: periodEnd.toISOString(),
            payment_method: paymentData.paymentMethod,
            payment_reference: data.reference
          })
          .select()
          .single();

        if (subscriptionError) {
          console.error('Error creating subscription:', subscriptionError);
        } else {
          // Create billing history record
          await supabase
            .from('subscription_billing_history')
            .insert({
              subscription_id: subscription.id,
              amount: plan.price,
              currency: plan.currency,
              payment_method: paymentData.paymentMethod,
              payment_reference: data.reference,
              status: 'pending',
              billing_period_start: currentDate.toISOString(),
              billing_period_end: periodEnd.toISOString(),
              discount_code_id: discountValidation?.discount_code_id,
              discount_amount: discountValidation?.discount_amount || 0,
              final_amount: finalAmount
            });
        }

        return {
          success: true,
          reference: data.reference,
          redirectUrl: data.redirectUrl,
          finalAmount: finalAmount,
          discountApplied: discountValidation?.discount_amount || 0,
          message: 'Subscription payment initiated successfully'
        };
      } else {
        throw new Error(data?.message || 'Payment initiation failed');
      }
    } catch (error: any) {
      console.error('Error in processSubscriptionPayment:', error);
      return {
        success: false,
        message: error.message || 'Subscription payment processing failed'
      };
    }
  },

  // Get user's course subscriptions
  async getUserSubscriptions() {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('user_course_subscriptions')
        .select(`
          *,
          course_subscription_plans (*)
        `)
        .eq('user_id', user.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching user subscriptions:', error);
      return [];
    }
  },

  // Get course subscription plans
  async getSubscriptionPlans() {
    try {
      const { data, error } = await supabase
        .from('course_subscription_plans')
        .select('*')
        .eq('active', true)
        .order('price', { ascending: true });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
      return [];
    }
  },

  // Check if user has access to a course
  async checkCourseAccess(courseId: string): Promise<boolean> {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) return false;

      // Check if user has paid for the course
      const { data: payment } = await supabase
        .from('course_payments')
        .select('*')
        .eq('course_id', courseId)
        .eq('user_id', user.user.id)
        .eq('status', 'paid')
        .maybeSingle();

      if (payment) return true;

      // Check if user has an active subscription that covers this course
      const { data: subscriptions } = await supabase
        .from('user_course_subscriptions')
        .select(`
          *,
          course_subscription_plans (*)
        `)
        .eq('user_id', user.user.id)
        .eq('status', 'active')
        .gte('current_period_end', new Date().toISOString());

      if (!subscriptions || subscriptions.length === 0) return false;

      // Check if any subscription allows access to this course
      for (const subscription of subscriptions) {
        const plan = subscription.course_subscription_plans;
        if (plan.course_access_type === 'unlimited') return true;
        
        if (plan.course_access_type === 'specific' && 
            plan.specific_course_ids?.includes(courseId)) {
          return true;
        }
      }

      return false;
    } catch (error) {
      console.error('Error checking course access:', error);
      return false;
    }
  }
};