import { supabase } from '@/integrations/supabase/client';

interface EmailAutomationConfig {
  recipientEmail: string;
  recipientName: string;
  templateType: 'welcome' | 'service_inquiry' | 'abandoned_cart' | 'reengagement' | 'referral';
  serviceType?: string;
  metadata?: Record<string, any>;
}

interface AutomationTrigger {
  type: 'signup' | 'service_inquiry' | 'cart_abandoned' | 'inactive_user' | 'referral_signup';
  userId?: string;
  email: string;
  name: string;
  data?: Record<string, any>;
}

// Email templates configuration
const EMAIL_TEMPLATES = {
  welcome: {
    subject: 'Welcome to WorkCentral! 🎉',
    delayMinutes: 0,
  },
  service_inquiry: {
    subject: 'Thank you for your interest in our services',
    delayMinutes: 5,
  },
  abandoned_cart: {
    subject: 'You left something behind...',
    delayMinutes: 120, // 2 hours
  },
  reengagement: {
    subject: 'We miss you! Come back and explore what\'s new',
    delayMinutes: 10080, // 7 days
  },
  referral: {
    subject: 'Your friend invited you to WorkCentral!',
    delayMinutes: 0,
  },
};

// Service-specific welcome messages
const SERVICE_WELCOME_MESSAGES: Record<string, string> = {
  virtual_office: 'Your professional business address awaits',
  coworking: 'Your flexible workspace is ready',
  meeting_rooms: 'Book your next meeting with ease',
  training: 'Start your learning journey today',
  recruitment: 'Find your perfect talent match',
  business_setup: 'Launch your Nigerian business seamlessly',
};

/**
 * Send automated email via edge function
 */
export async function sendAutomatedEmail(config: EmailAutomationConfig): Promise<boolean> {
  try {
    const { recipientEmail, recipientName, templateType, serviceType, metadata } = config;
    
    const template = EMAIL_TEMPLATES[templateType];
    const serviceMessage = serviceType ? SERVICE_WELCOME_MESSAGES[serviceType] : '';
    
    const { data, error } = await supabase.functions.invoke('send-marketing-email', {
      body: {
        to: recipientEmail,
        subject: template.subject,
        template: templateType,
        variables: {
          name: recipientName,
          serviceType: serviceType || 'general',
          serviceMessage,
          ...metadata,
        },
      },
    });

    if (error) {
      console.error('Email automation error:', error);
      return false;
    }

    // Log the email send
    await logEmailSend(recipientEmail, templateType, serviceType);
    
    console.log('Automated email sent successfully:', data);
    return true;
  } catch (error) {
    console.error('Failed to send automated email:', error);
    return false;
  }
}

/**
 * Trigger welcome email on user signup
 */
export async function triggerWelcomeEmail(
  email: string, 
  name: string, 
  serviceType?: string
): Promise<boolean> {
  return sendAutomatedEmail({
    recipientEmail: email,
    recipientName: name,
    templateType: 'welcome',
    serviceType,
    metadata: {
      signupDate: new Date().toISOString(),
    },
  });
}

/**
 * Trigger service inquiry follow-up
 */
export async function triggerServiceInquiryEmail(
  email: string,
  name: string,
  serviceType: string,
  inquiryDetails?: Record<string, any>
): Promise<boolean> {
  return sendAutomatedEmail({
    recipientEmail: email,
    recipientName: name,
    templateType: 'service_inquiry',
    serviceType,
    metadata: {
      inquiryDate: new Date().toISOString(),
      ...inquiryDetails,
    },
  });
}

/**
 * Trigger abandoned cart recovery email
 */
export async function triggerAbandonedCartEmail(
  email: string,
  name: string,
  cartItems?: any[]
): Promise<boolean> {
  return sendAutomatedEmail({
    recipientEmail: email,
    recipientName: name,
    templateType: 'abandoned_cart',
    metadata: {
      cartItems,
      abandonedAt: new Date().toISOString(),
    },
  });
}

/**
 * Trigger re-engagement email for inactive users
 */
export async function triggerReengagementEmail(
  email: string,
  name: string,
  lastActiveDate: string
): Promise<boolean> {
  return sendAutomatedEmail({
    recipientEmail: email,
    recipientName: name,
    templateType: 'reengagement',
    metadata: {
      lastActiveDate,
      inactiveDays: Math.floor(
        (Date.now() - new Date(lastActiveDate).getTime()) / (1000 * 60 * 60 * 24)
      ),
    },
  });
}

/**
 * Trigger referral invitation email
 */
export async function triggerReferralEmail(
  email: string,
  referrerName: string,
  referralCode: string
): Promise<boolean> {
  return sendAutomatedEmail({
    recipientEmail: email,
    recipientName: 'Friend',
    templateType: 'referral',
    metadata: {
      referrerName,
      referralCode,
      referralLink: `${window.location.origin}/signup?ref=${referralCode}`,
    },
  });
}

/**
 * Log email sends for analytics
 */
async function logEmailSend(
  recipientEmail: string,
  templateType: string,
  serviceType?: string
): Promise<void> {
  try {
    await supabase.from('email_logs').insert({
      to_email: recipientEmail,
      subject: `${templateType} - ${serviceType || 'general'}`,
      body: JSON.stringify({ templateType, serviceType }),
      status: 'sent',
    });
  } catch (error) {
    console.error('Failed to log email send:', error);
  }
}

/**
 * Process automation triggers from events
 */
export async function processAutomationTrigger(trigger: AutomationTrigger): Promise<void> {
  switch (trigger.type) {
    case 'signup':
      await triggerWelcomeEmail(
        trigger.email,
        trigger.name,
        trigger.data?.serviceType
      );
      break;
    case 'service_inquiry':
      await triggerServiceInquiryEmail(
        trigger.email,
        trigger.name,
        trigger.data?.serviceType || 'general',
        trigger.data
      );
      break;
    case 'cart_abandoned':
      await triggerAbandonedCartEmail(
        trigger.email,
        trigger.name,
        trigger.data?.cartItems
      );
      break;
    case 'inactive_user':
      await triggerReengagementEmail(
        trigger.email,
        trigger.name,
        trigger.data?.lastActiveDate || ''
      );
      break;
    case 'referral_signup':
      await triggerReferralEmail(
        trigger.email,
        trigger.data?.referrerName || '',
        trigger.data?.referralCode || ''
      );
      break;
  }
}

/**
 * Get email automation statistics
 */
export async function getEmailAutomationStats(): Promise<{
  totalSent: number;
  openRate: number;
  clickRate: number;
  byTemplate: Record<string, number>;
}> {
  try {
    const { data: logs, error } = await supabase
      .from('email_logs')
      .select('*')
      .order('sent_at', { ascending: false })
      .limit(1000);

    if (error) throw error;

    const totalSent = logs?.length || 0;
    // Parse subject to get template type for stats
    const byTemplate: Record<string, number> = {};
    logs?.forEach(log => {
      const subject = log.subject || 'unknown';
      const type = subject.split(' - ')[0] || 'unknown';
      byTemplate[type] = (byTemplate[type] || 0) + 1;
    });

    return {
      totalSent,
      openRate: 0, // Would need tracking pixel implementation
      clickRate: 0, // Would need link tracking implementation
      byTemplate,
    };
  } catch (error) {
    console.error('Failed to get email stats:', error);
    return {
      totalSent: 0,
      openRate: 0,
      clickRate: 0,
      byTemplate: {},
    };
  }
}
