// @ts-nocheck
import { supabase } from '@/integrations/supabase/client';

export type CheckInType = 
  | 'member_access'        // Coworking member → access_sessions
  | 'vo_service_usage'     // Virtual office client → access_sessions + usage tracking
  | 'booking_checkin'      // Has meeting/training room booking → link to booking
  | 'prospect_visit'       // Potential client tour → special tracking + sales alert
  | 'standard_visitor';    // Regular visitor → reception_visitors

export interface CheckInContext {
  person?: {
    id: string;
    person_type: 'visitor' | 'client' | 'prospect';
    first_name: string;
    last_name: string;
    email?: string;
    phone_number?: string;
    company?: string;
  };
  purpose: string;
  serviceType?: string;
  expectedDuration?: number;
}

export interface CheckInDecision {
  checkInType: CheckInType;
  route: string;
  metadata: {
    requiresHostNotification: boolean;
    requiresSalesAlert: boolean;
    autoApprove: boolean;
    tableName: string;
    additionalActions: string[];
  };
}

/**
 * Determines the appropriate check-in flow based on person type and context
 */
export const determineCheckInType = async (
  context: CheckInContext
): Promise<CheckInDecision> => {
  const { person, purpose, serviceType } = context;

  // No person profile = standard visitor
  if (!person) {
    return {
      checkInType: 'standard_visitor',
      route: '/reception/check-in',
      metadata: {
        requiresHostNotification: true,
        requiresSalesAlert: false,
        autoApprove: false,
        tableName: 'reception_visitors',
        additionalActions: ['generate_badge', 'send_host_notification']
      }
    };
  }

  // CLIENT - Check for active subscriptions/bookings
  if (person.person_type === 'client') {
    // Check for coworking membership
    const hasCoworking = await hasActiveSubscription(person.id, 'coworking');
    if (hasCoworking) {
      return {
        checkInType: 'member_access',
        route: '/member/access',
        metadata: {
          requiresHostNotification: false,
          requiresSalesAlert: false,
          autoApprove: true,
          tableName: 'access_sessions',
          additionalActions: ['grant_member_access', 'log_usage']
        }
      };
    }

    // Check for virtual office subscription
    const hasVirtualOffice = await hasActiveSubscription(person.id, 'virtual_office');
    if (hasVirtualOffice) {
      return {
        checkInType: 'vo_service_usage',
        route: '/virtual-office/usage',
        metadata: {
          requiresHostNotification: false,
          requiresSalesAlert: false,
          autoApprove: true,
          tableName: 'access_sessions',
          additionalActions: ['log_vo_usage', 'check_credits', 'offer_meeting_room']
        }
      };
    }

    // Check for meeting/training room booking
    const booking = await hasBookingToday(person.id);
    if (booking) {
      return {
        checkInType: 'booking_checkin',
        route: '/booking/check-in',
        metadata: {
          requiresHostNotification: false,
          requiresSalesAlert: false,
          autoApprove: true,
          tableName: 'reception_visitors',
          additionalActions: ['link_to_booking', 'activate_room_access']
        }
      };
    }

    // Client without active services = standard visitor
    return {
      checkInType: 'standard_visitor',
      route: '/reception/check-in',
      metadata: {
        requiresHostNotification: true,
        requiresSalesAlert: false,
        autoApprove: false,
        tableName: 'reception_visitors',
        additionalActions: ['generate_badge', 'send_host_notification', 'upsell_opportunity']
      }
    };
  }

  // PROSPECT - Special tracking + sales notification
  if (person.person_type === 'prospect') {
    return {
      checkInType: 'prospect_visit',
      route: '/prospect/tour',
      metadata: {
        requiresHostNotification: true,
        requiresSalesAlert: true,
        autoApprove: true,
        tableName: 'reception_visitors',
        additionalActions: [
          'notify_sales_team',
          'track_prospect_visit',
          'offer_space_tour',
          'collect_feedback'
        ]
      }
    };
  }

  // Default: standard visitor
  return {
    checkInType: 'standard_visitor',
    route: '/reception/check-in',
    metadata: {
      requiresHostNotification: true,
      requiresSalesAlert: false,
      autoApprove: false,
      tableName: 'reception_visitors',
      additionalActions: ['generate_badge', 'send_host_notification']
    }
  };
};

/**
 * Check if person has active subscription of a specific type
 */
export const hasActiveSubscription = async (
  personProfileId: string,
  subscriptionType: 'coworking' | 'virtual_office' | 'private_office'
): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('person_service_relationships')
      .select('id, status, end_date')
      .eq('person_profile_id', personProfileId)
      .eq('relationship_type', 'subscription')
      .eq('status', 'active')
      .or(`service_type.eq.${subscriptionType === 'coworking' ? 'shared_workspace' : subscriptionType}`)
      .maybeSingle();

    if (error) {
      console.error('Error checking subscription:', error);
      return false;
    }

    // Check if subscription hasn't expired
    if (data && data.end_date) {
      const endDate = new Date(data.end_date);
      const today = new Date();
      return endDate >= today;
    }

    return !!data;
  } catch (error) {
    console.error('Error in hasActiveSubscription:', error);
    return false;
  }
};

/**
 * Check if person has a booking for today
 */
export const hasBookingToday = async (
  personProfileId: string
): Promise<{ id: string; service_type: string } | null> => {
  try {
    // Use server time to prevent client clock skew issues
    const { data: serverDate, error: dateError } = await supabase.rpc('get_server_date');
    const today = dateError ? new Date().toISOString().split('T')[0] : serverDate;
    
    console.log('🔍 Checking for existing visits on', today, '(server date)');
    
    const { data: existingVisits, error: checkError } = await supabase
      .from('unified_service_bookings')
      .select('id, service_type, booking_date, start_time')
      .eq('person_profile_id', personProfileId)
      .gte('booking_date', today)
      .lte('booking_date', today)
      .in('booking_status', ['confirmed', 'pending'])
      .maybeSingle();

    if (error) {
      console.error('Error checking bookings:', error);
      return null;
    }

    return data ? { id: data.id, service_type: data.service_type } : null;
  } catch (error) {
    console.error('Error in hasBookingToday:', error);
    return null;
  }
};

/**
 * Find or create person profile based on email/phone
 */
export const findOrCreatePersonProfile = async (
  visitorData: {
    email?: string;
    phone_number?: string;
    first_name: string;
    last_name: string;
    company?: string;
  }
): Promise<{ id: string | null; person_type: 'visitor' | 'client' | 'prospect' } | null> => {
  try {
    console.log('🔍 Finding or creating visitor profile for:', {
      email: visitorData.email,
      phone: visitorData.phone_number,
      name: `${visitorData.first_name} ${visitorData.last_name}`,
      company: visitorData.company
    });

    // For kiosk visitors, we'll check unified_person_profiles only for existing users
    // If no match, we'll allow NULL person_profile_id in reception_visitors
    
    // Only check for existing profiles if we have contact info
    if (visitorData.email || visitorData.phone_number) {
      console.log('🔍 Checking for existing person in unified_person_profiles...');
      
      let query = supabase
        .from('unified_person_profiles')
        .select('id, person_type, first_name, last_name, email, phone_number');

      if (visitorData.email) {
        console.log('🔍 Searching by email:', visitorData.email);
        query = query.eq('email', visitorData.email);
      } else if (visitorData.phone_number) {
        console.log('🔍 Searching by phone:', visitorData.phone_number);
        query = query.eq('phone_number', visitorData.phone_number);
      }

      try {
        const { data: existingProfile, error } = await query.maybeSingle();

        if (error) {
          console.error('❌ Error searching for existing profile:', error);
          // Continue without person profile (NULL)
        } else if (existingProfile) {
          console.log('✅ Found existing unified profile:', existingProfile);
          return existingProfile as { id: string; person_type: 'visitor' | 'client' | 'prospect' };
        }
      } catch (searchError) {
        console.error('❌ Exception during profile search:', searchError);
        // Continue without person profile
      }
    }

    // No existing profile found - for kiosk visitors, we'll proceed with NULL person_profile_id
    // This allows friction-free check-ins without requiring user registration
    console.log('ℹ️ No existing profile found. Proceeding with anonymous visitor check-in.');
    return { id: null, person_type: 'visitor' };
  } catch (error) {
    console.error('❌ Error in findOrCreatePersonProfile:', error);
    console.error('❌ Full error details:', JSON.stringify(error, null, 2));
    return null;
  }
};

/**
 * Execute check-in based on determined type
 */
export const executeCheckIn = async (
  decision: CheckInDecision,
  visitorData: any,
  workspaceId: string
): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    console.log('🚀 Executing check-in with decision:', decision.checkInType);
    console.log('📝 Visitor data:', {
      name: `${visitorData.first_name} ${visitorData.last_name}`,
      email: visitorData.email,
      person_profile_id: visitorData.person_profile_id,
      workspace_id: workspaceId
    });

    const tableName = decision.metadata.tableName;
    const actions = decision.metadata.additionalActions;

    // Route to appropriate table
    if (tableName === 'access_sessions') {
      console.log('📍 Creating access session...');
      // Get server time for consistent timestamps
      const { data: serverTime, error: timeError } = await supabase.rpc('get_server_time_iso');
      const checkInTime = timeError ? new Date().toISOString() : serverTime;
      
      // Create access session for members/VO clients
      const { data, error } = await supabase
        .from('access_sessions')
        .insert({
          person_profile_id: visitorData.person_profile_id,
          workspace_location_id: workspaceId,
          session_type: decision.checkInType === 'member_access' ? 'client_access' : 'service_usage',
          check_in_time: checkInTime,
          access_method: visitorData.access_method || 'qr_code',
          status: 'active'
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Access session creation failed:', error);
        throw error;
      }

      console.log('✅ Access session created:', data);
      return { success: true, data };
    } else {
      console.log('📍 Creating reception visitor record...');
      
      // Get server time for consistent timestamps
      const { data: serverTime, error: timeError } = await supabase.rpc('get_server_time_iso');
      const checkInTime = timeError ? new Date().toISOString() : serverTime;
      
      const insertPayload = {
        ...visitorData,
        workspace_id: workspaceId,
        location_id: visitorData.location_id || null, // Multi-location tracking
        status: decision.metadata.autoApprove ? 'checked_in' : 'expected',
        check_in_time: decision.metadata.autoApprove ? checkInTime : null,
        visitor_token: `V${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
        service_booking_id: visitorData.service_booking_id || null,
        is_prospect_tour: decision.checkInType === 'prospect_visit'
      };
      
      console.log('📝 Reception insert payload:', insertPayload);
      
      // Create reception visitor record
      const { data, error } = await supabase
        .from('reception_visitors')
        .insert(insertPayload)
        .select()
        .single();

      if (error) {
        console.error('❌ Reception visitor creation failed:', error);
        console.error('❌ Full error details:', JSON.stringify(error, null, 2));
        throw error;
      }

      console.log('✅ Reception visitor created:', data);

      // Execute additional actions
      if (actions.includes('send_host_notification') && data.host_email) {
        console.log('📧 Sending host notification...');
        await sendHostNotificationAction(data);
      }

      if (actions.includes('notify_sales_team')) {
        console.log('📧 Notifying sales team...');
        await notifySalesTeam(data);
      }

      if (actions.includes('track_prospect_visit')) {
        console.log('📊 Tracking prospect visit...');
        await trackProspectVisit(data);
      }

      return { success: true, data };
    }
  } catch (error) {
    console.error('Error executing check-in:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

/**
 * Send host notification when visitor checks in
 */
const sendHostNotificationAction = async (visitorData: any) => {
  try {
    await supabase.functions.invoke('send-reception-notification', {
      body: {
        type: 'visitor_checkin',
        host_email: visitorData.host_email,
        host_name: visitorData.host_name || 'Host',
        visitor_name: `${visitorData.first_name} ${visitorData.last_name}`,
        visitor_company: visitorData.company,
        check_in_time: visitorData.check_in_time || new Date().toISOString(),
        purpose: visitorData.purpose_of_visit
      }
    });
    console.log('✅ Host notification sent successfully');
  } catch (error) {
    console.error('Error sending host notification:', error);
  }
};

/**
 * Notify sales team of prospect visit
 */
const notifySalesTeam = async (visitorData: any) => {
  try {
    await supabase.functions.invoke('send-sales-notification', {
      body: {
        type: 'prospect_arrival',
        visitor_name: `${visitorData.first_name} ${visitorData.last_name}`,
        visitor_company: visitorData.company,
        visitor_email: visitorData.email,
        check_in_time: visitorData.check_in_time || new Date().toISOString(),
        purpose: visitorData.purpose_of_visit
      }
    });
  } catch (error) {
    console.error('Error notifying sales team:', error);
  }
};

/**
 * Track prospect visit for conversion analytics
 */
const trackProspectVisit = async (visitorData: any) => {
  try {
    // Insert into prospect_interactions table
    await supabase
      .from('prospect_interactions')
      .insert({
        person_profile_id: visitorData.person_profile_id,
        workspace_location_id: visitorData.workspace_id,
        interaction_type: 'tour_visit',
        interaction_date: new Date().toISOString(),
        interaction_details: visitorData.purpose_of_visit,
        lead_score: 50,
        service_interest: visitorData.service_type ? [visitorData.service_type] : []
      });
  } catch (error) {
    console.error('Error tracking prospect visit:', error);
  }
};
