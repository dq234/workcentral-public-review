
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { DashboardServices, DashboardAnalytics } from "../types/dashboardTypes";

export const fetchDashboardData = async (userId: string): Promise<{
  services: DashboardServices;
  analytics: DashboardAnalytics;
}> => {
  try {
    // Fetch business setups
    const { data: businessSetups, error: businessSetupError } = await supabase
      .from('business_setups')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (businessSetupError) throw businessSetupError;

    // Fetch virtual office selections
    const { data: virtualOffice, error: virtualOfficeError } = await supabase
      .from('virtual_office_selections')
      .select('*')
      .in('business_setup_id', businessSetups?.map(bs => bs.id) || [])
      .order('created_at', { ascending: false });

    if (virtualOfficeError) throw virtualOfficeError;

    // For demo purposes, let's create mock data for the other services
    // In a real app, these would come from database tables
    
    // Mock physical office data
    const physicalOffice = [
      { 
        id: "po-123", 
        user_id: userId,
        type: "Private Office", 
        location: "Business Center, 123 Main St",
        status: "active", 
        created_at: new Date().toISOString(),
        start_date: new Date().toISOString(),
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
    
    // Mock digital tools data
    const digitalTools = [
      { 
        id: "dt-456", 
        user_id: userId,
        name: "Business Analytics Platform", 
        subscription_tier: "Professional",
        status: "active", 
        users_count: 5,
        created_at: new Date().toISOString()
      }
    ];
    
    // Mock recruitment services data
    const recruitment = [
      { 
        id: "rs-789", 
        user_id: userId,
        position: "Senior Software Developer",
        department: "Engineering", 
        status: "In Progress", 
        applicants_count: 18,
        created_at: new Date().toISOString()
      }
    ];
    
    // Mock training programs data
    const training = [
      { 
        id: "tp-012", 
        user_id: userId,
        title: "Leadership Excellence Program",
        type: "Executive Development", 
        status: "In Progress", 
        progress: 35,
        created_at: new Date().toISOString()
      }
    ];

    const services: DashboardServices = {
      businessSetups: businessSetups || [],
      virtualOffice: virtualOffice || [],
      physicalOffice,
      digitalTools,
      recruitment,
      training,
      loading: false
    };

    // Create analytics data
    const serviceData = [
      { name: 'Virtual Office', count: virtualOffice?.length || 0 },
      { name: 'Business Setup', count: businessSetups?.length || 0 },
      { name: 'Physical Office', count: physicalOffice.length },
      { name: 'Digital Tools', count: digitalTools.length },
      { name: 'Recruitment', count: recruitment.length },
      { name: 'Training', count: training.length }
    ];

    // Mock activity data with proper type annotations
    const activities = [
      {
        id: 'act-1',
        action: 'Updated business registration',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        service: 'Business Setup',
        icon: 'document' as const
      },
      {
        id: 'act-2',
        action: 'Added virtual office service',
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        service: 'Virtual Office',
        icon: 'office' as const
      },
      {
        id: 'act-3',
        action: 'Scheduled interview',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        service: 'Recruitment',
        icon: 'user' as const
      },
      {
        id: 'act-4',
        action: 'Booked training session',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        service: 'Training',
        icon: 'calendar' as const
      }
    ];

    // Mock billing information
    const billingInfo = {
      nextPayment: {
        amount: 250,
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        service: 'Virtual Office Subscription'
      },
      recentInvoices: [
        {
          id: 'inv-1',
          description: 'Virtual Office - Monthly',
          amount: 250,
          date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          status: 'paid' as const
        },
        {
          id: 'inv-2',
          description: 'Digital Tools - Quarterly',
          amount: 450,
          date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          status: 'paid' as const
        },
        {
          id: 'inv-3',
          description: 'Private Office - One-time',
          amount: 150,
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          status: 'due' as const
        }
      ]
    };

    const analytics: DashboardAnalytics = {
      serviceData,
      activities,
      billingInfo
    };

    return { services, analytics };
  } catch (error) {
    console.error('Error fetching service data:', error);
    toast.error('Failed to load service data');
    throw error;
  }
};
