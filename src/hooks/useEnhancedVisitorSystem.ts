import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

export interface VisitorProfile {
  id: string;
  phone_number?: string;
  email?: string;
  first_name: string;
  last_name: string;
  company?: string;
  photo_url?: string;
  qr_code: string;
  preferences: any;
  security_level: 'standard' | 'high' | 'vip';
  status: 'active' | 'blocked' | 'pending';
  visit_count: number;
  last_visit_at?: string;
  created_at: string;
  updated_at: string;
}

export interface VisitorVisit {
  id: string;
  visitor_profile_id: string;
  location_id: string;
  host_name?: string;
  purpose_of_visit: string;
  visitor_type: string;
  expected_duration: number;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  check_in_time: string;
  check_out_time?: string;
  status: string;
  badge_number?: string;
  created_at: string;
  updated_at: string;
}

export interface FrequentHost {
  id: string;
  visitor_profile_id: string;
  host_name: string;
  visit_count: number;
  last_visit_at: string;
}

export interface VisitorRecognitionResult {
  found: boolean;
  visitor?: VisitorProfile;
  frequentHosts?: FrequentHost[];
  lastVisit?: VisitorVisit;
  suggestions?: {
    hosts: string[];
    purposes: string[];
  };
}

export const useEnhancedVisitorSystem = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const { toast } = useToast();

  // Recognize returning visitor by phone or email
  const recognizeVisitor = async (
    phone?: string, 
    email?: string
  ): Promise<VisitorRecognitionResult> => {
    if (!phone && !email) {
      throw new Error('Phone number or email is required');
    }

    setIsRecognizing(true);
    try {
      // Find visitor profile
      const { data: visitorProfile, error: profileError } = await supabase
        .rpc('find_visitor_profile', {
          p_phone: phone || null,
          p_email: email || null
        });

      if (profileError) {
        console.error('Error finding visitor:', profileError);
        throw profileError;
      }

      if (!visitorProfile) {
        return { found: false };
      }

      // Get frequent hosts
      const { data: frequentHosts } = await supabase
        .from('visitor_frequent_hosts')
        .select('*')
        .eq('visitor_profile_id', visitorProfile.id)
        .order('visit_count', { ascending: false })
        .limit(5);

      // Get last visit
      const { data: lastVisit } = await supabase
        .from('visitor_visits')
        .select('*')
        .eq('visitor_profile_id', visitorProfile.id)
        .order('check_in_time', { ascending: false })
        .limit(1)
        .single();

      // Log recognition attempt
      await supabase.from('visitor_recognition_logs').insert({
        visitor_profile_id: visitorProfile.id,
        recognition_method: phone ? 'phone' : 'email',
        recognition_data: { phone, email },
        success: true,
        confidence_score: 1.0
      });

      return {
        found: true,
        visitor: visitorProfile as VisitorProfile,
        frequentHosts: frequentHosts || [],
        lastVisit: lastVisit || undefined,
        suggestions: {
          hosts: frequentHosts?.map(h => h.host_name) || [],
          purposes: lastVisit ? [lastVisit.purpose_of_visit] : []
        }
      };
    } catch (error) {
      console.error('Recognition error:', error);
      
      // Log failed recognition attempt
      await supabase.from('visitor_recognition_logs').insert({
        recognition_method: phone ? 'phone' : 'email',
        recognition_data: { phone, email },
        success: false,
        confidence_score: 0
      });

      throw error;
    } finally {
      setIsRecognizing(false);
    }
  };

  // Create or update visitor profile
  const createOrUpdateVisitorProfile = async (
    phone: string,
    email: string,
    firstName: string,
    lastName: string,
    company?: string,
    photoUrl?: string
  ): Promise<string> => {
    try {
      const { data: visitorId, error } = await supabase
        .rpc('create_or_update_visitor_profile', {
          p_phone: phone,
          p_email: email,
          p_first_name: firstName,
          p_last_name: lastName,
          p_company: company || null,
          p_photo_url: photoUrl || null
        });

      if (error) {
        console.error('Error creating/updating visitor profile:', error);
        throw error;
      }

      return visitorId;
    } catch (error) {
      console.error('Profile creation error:', error);
      throw error;
    }
  };

  // Enhanced check-in for returning visitor
  const checkInVisitorEnhanced = async (
    visitorProfileId: string,
    locationId: string,
    hostName: string,
    purposeOfVisit: string,
    visitorType: string = 'business',
    expectedDuration: number = 60,
    emergencyContactName?: string,
    emergencyContactPhone?: string,
    notes?: string
  ): Promise<string> => {
    setIsLoading(true);
    try {
      const { data: visitId, error } = await supabase
        .rpc('check_in_visitor_enhanced', {
          p_visitor_profile_id: visitorProfileId,
          p_location_id: locationId,
          p_host_name: hostName,
          p_purpose_of_visit: purposeOfVisit,
          p_visitor_type: visitorType,
          p_expected_duration: expectedDuration,
          p_emergency_contact_name: emergencyContactName || null,
          p_emergency_contact_phone: emergencyContactPhone || null,
          p_notes: notes || null
        });

      if (error) {
        console.error('Error checking in visitor:', error);
        throw error;
      }

      toast({
        title: "Check-in Successful",
        description: "Visitor has been checked in successfully",
      });

      return visitId;
    } catch (error) {
      console.error('Check-in error:', error);
      toast({
        title: "Check-in Failed",
        description: "There was an error checking in the visitor",
        variant: "destructive"
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Quick check-in for returning visitor (minimal form)
  const quickCheckIn = async (
    visitorProfileId: string,
    locationId: string,
    hostName: string,
    purposeOfVisit: string
  ): Promise<string> => {
    return checkInVisitorEnhanced(
      visitorProfileId,
      locationId,
      hostName,
      purposeOfVisit
    );
  };

  // Get visitor by QR code
  const getVisitorByQRCode = async (qrCode: string): Promise<VisitorProfile | null> => {
    try {
      const { data: visitor, error } = await supabase
        .from('visitor_profiles')
        .select('*')
        .eq('qr_code', qrCode)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error finding visitor by QR code:', error);
        throw error;
      }

      return visitor as VisitorProfile || null;
    } catch (error) {
      console.error('QR code lookup error:', error);
      throw error;
    }
  };

  // Get visitor visit history
  const getVisitorHistory = async (visitorProfileId: string, limit: number = 10) => {
    try {
      const { data: visits, error } = await supabase
        .from('visitor_visits')
        .select('*')
        .eq('visitor_profile_id', visitorProfileId)
        .order('check_in_time', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching visitor history:', error);
        throw error;
      }

      return visits || [];
    } catch (error) {
      console.error('History fetch error:', error);
      throw error;
    }
  };

  return {
    recognizeVisitor,
    createOrUpdateVisitorProfile,
    checkInVisitorEnhanced,
    quickCheckIn,
    getVisitorByQRCode,
    getVisitorHistory,
    isLoading,
    isRecognizing
  };
};