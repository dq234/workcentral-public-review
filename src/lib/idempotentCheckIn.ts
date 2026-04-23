// @ts-nocheck
/**
 * Enhanced Check-in Handler with Duplicate Prevention
 * Handles unique constraint violations gracefully and provides idempotent check-ins
 */
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface IdempotentCheckInResult {
  success: boolean;
  isExisting: boolean;
  visitor: any;
  message: string;
}

/**
 * Idempotent check-in that prevents duplicates and handles existing active visits
 */
export const performIdempotentCheckIn = async (
  visitorData: {
    first_name: string;
    last_name: string;
    email?: string;
    phone?: string;
    company?: string;
    purpose_of_visit: string;
    visitor_type?: string;
    host_name?: string;
    person_profile_id?: string;
  }
): Promise<IdempotentCheckInResult> => {
  
  console.log('🔄 Starting idempotent check-in for:', visitorData.email || visitorData.phone);

  try {
    // Step 1: Check for existing active visits first
    const existingVisit = await findExistingActiveVisit(visitorData);
    
    if (existingVisit) {
      console.log('✅ Found existing active visit:', existingVisit.id);
      
      toast({
        title: "Already Checked In",
        description: `${visitorData.first_name} ${visitorData.last_name} is already checked in since ${new Date(existingVisit.check_in_time).toLocaleTimeString()}.`,
        variant: "default"
      });

      return {
        success: true,
        isExisting: true,
        visitor: existingVisit,
        message: "Visitor is already checked in"
      };
    }

    // Step 2: Attempt new check-in
    const newVisit = await performNewCheckIn(visitorData);
    
    console.log('✅ New check-in successful:', newVisit.id);
    
    toast({
      title: "Check-in Successful",
      description: `${visitorData.first_name} ${visitorData.last_name} has been checked in successfully.`
    });

    return {
      success: true,
      isExisting: false,
      visitor: newVisit,
      message: "New check-in completed successfully"
    };

  } catch (error: any) {
    console.error('❌ Check-in error:', error);

    // Handle unique constraint violations gracefully
    if (error.code === '23505' || error.message?.includes('unique') || error.message?.includes('duplicate')) {
      console.log('🔄 Handling unique constraint violation - checking for existing visit...');
      
      // Try to find the existing visit that caused the conflict
      const existingVisit = await findExistingActiveVisit(visitorData);
      
      if (existingVisit) {
        toast({
          title: "Already Checked In",
          description: `${visitorData.first_name} ${visitorData.last_name} is already checked in. Returning existing visit.`
        });

        return {
          success: true,
          isExisting: true,
          visitor: existingVisit,
          message: "Duplicate prevented - returning existing visit"
        };
      }
    }

    // Handle other errors
    toast({
      title: "Check-in Failed",
      description: error.message || "Failed to check in visitor. Please try again.",
      variant: "destructive"
    });

    return {
      success: false,
      isExisting: false,
      visitor: null,
      message: error.message || "Check-in failed"
    };
  }
};

/**
 * Find existing active visit for a visitor
 */
const findExistingActiveVisit = async (visitorData: any) => {
  console.log('🔍 Searching for existing active visits...');

  // Search in enhanced system first
  if (visitorData.person_profile_id || visitorData.email || visitorData.phone) {
    let query = supabase
      .from('visitor_visits')
      .select(`
        *,
        visitor_profiles (
          first_name,
          last_name,
          email,
          phone_number,
          company
        )
      `)
      .eq('status', 'checked_in');

    if (visitorData.person_profile_id) {
      query = query.eq('visitor_profile_id', visitorData.person_profile_id);
    } else if (visitorData.email) {
      query = query.eq('visitor_profiles.email', visitorData.email);
    } else if (visitorData.phone) {
      query = query.eq('visitor_profiles.phone_number', visitorData.phone);
    }

    const { data: enhancedVisit } = await query.maybeSingle();
    
    if (enhancedVisit) {
      console.log('📍 Found active visit in enhanced system');
      return enhancedVisit;
    }
  }

  // Search in legacy system
  let legacyQuery = supabase
    .from('reception_visitors')
    .select('*')
    .eq('status', 'checked_in');

  if (visitorData.person_profile_id) {
    legacyQuery = legacyQuery.eq('person_profile_id', visitorData.person_profile_id);
  } else if (visitorData.email) {
    legacyQuery = legacyQuery.eq('email', visitorData.email);
  } else if (visitorData.phone) {
    legacyQuery = legacyQuery.eq('phone', visitorData.phone);
  } else {
    // Fallback: match by name if no unique identifiers
    legacyQuery = legacyQuery
      .eq('first_name', visitorData.first_name)
      .eq('last_name', visitorData.last_name);
  }

  const { data: legacyVisit } = await legacyQuery.maybeSingle();
  
  if (legacyVisit) {
    console.log('📍 Found active visit in legacy system');
    return legacyVisit;
  }

  console.log('🚫 No existing active visits found');
  return null;
};

/**
 * Perform new check-in using atomic RPC function
 */
const performNewCheckIn = async (visitorData: any) => {
  console.log('🆕 Creating atomic check-in for:', visitorData.email || visitorData.phone);

  // Use atomic check-in RPC function
  const { data, error } = await supabase.rpc('checkin_visitor_atomic', {
    p_first_name: visitorData.first_name,
    p_last_name: visitorData.last_name,
    p_email: visitorData.email || null,
    p_phone: visitorData.phone || null,
    p_company: visitorData.company || null,
    p_purpose_of_visit: visitorData.purpose_of_visit,
    p_visitor_type: visitorData.visitor_type || 'business',
    p_host_name: visitorData.host_name || null,
    p_use_enhanced_system: true
  });

  if (error) {
    console.error('Atomic check-in failed:', error);
    throw error;
  }

  const result = data?.[0];
  if (!result?.success) {
    throw new Error(result?.message || 'Check-in operation failed');
  }

  console.log('✅ Atomic check-in completed:', result);
  
  // Return in expected format
  return {
    id: result.visit_id,
    visitor_profile_id: result.visitor_profile_id,
    badge_id: result.badge_id,
    badge_number: result.badge_number,
    check_in_time: result.check_in_time,
    visitor_name: result.visitor_name,
    is_existing: result.is_existing_visitor
  };
};

/**
 * Legacy check-in handler with duplicate prevention
 */
export const performLegacyCheckIn = async (visitorData: any): Promise<IdempotentCheckInResult> => {
  try {
    // Check for existing active legacy visitor
    const existingQuery = supabase
      .from('reception_visitors')
      .select('*')
      .eq('status', 'checked_in');

    if (visitorData.email) {
      existingQuery.eq('email', visitorData.email);
    } else if (visitorData.phone) {
      existingQuery.eq('phone', visitorData.phone);
    } else {
      existingQuery.eq('first_name', visitorData.first_name).eq('last_name', visitorData.last_name);
    }

    const { data: existingVisitor } = await existingQuery.maybeSingle();

    if (existingVisitor) {
      return {
        success: true,
        isExisting: true,
        visitor: existingVisitor,
        message: "Visitor already checked in (legacy system)"
      };
    }

    // Create new legacy check-in
    const { data: newVisitor, error } = await supabase
      .from('reception_visitors')
      .insert({
        ...visitorData,
        status: 'checked_in',
        check_in_time: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      isExisting: false,
      visitor: newVisitor,
      message: "New legacy check-in successful"
    };

  } catch (error: any) {
    if (error.code === '23505') {
      // Handle unique constraint violation by finding existing record
      const { data: existingVisitor } = await supabase
        .from('reception_visitors')
        .select('*')
        .eq('status', 'checked_in')
        .or(`email.eq.${visitorData.email},phone.eq.${visitorData.phone}`)
        .maybeSingle();

      if (existingVisitor) {
        return {
          success: true,
          isExisting: true,
          visitor: existingVisitor,
          message: "Duplicate prevented - returning existing legacy visit"
        };
      }
    }

    return {
      success: false,
      isExisting: false,
      visitor: null,
      message: error.message
    };
  }
};