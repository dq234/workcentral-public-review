import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  UnifiedPersonProfile, 
  AccessSession, 
  CheckInFormData,
  UniversalAccessDashboardStats
} from '@/types/unified-platform';

export const useUnifiedPlatform = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createOrFindPersonProfile = async (data: Partial<UnifiedPersonProfile>): Promise<UnifiedPersonProfile | null> => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('unified_person_profiles')
        .select('*');
      
      if (data.email) {
        query = query.eq('email', data.email).eq('person_type', data.person_type);
      } else if (data.phone_number) {
        query = query.eq('phone_number', data.phone_number).eq('person_type', data.person_type);
      }
      
      const { data: existingPerson, error: findError } = await query.single();
      
      if (findError && findError.code !== 'PGRST116') {
        throw findError;
      }
      
      if (existingPerson) {
        const { data: updatedPerson, error: updateError } = await supabase
          .from('unified_person_profiles')
          .update({
            first_name: data.first_name || existingPerson.first_name,
            last_name: data.last_name || existingPerson.last_name,
            company: data.company || existingPerson.company,
            photo_url: data.photo_url || existingPerson.photo_url
          })
          .eq('id', existingPerson.id)
          .select()
          .single();
          
        if (updateError) throw updateError;
        return updatedPerson as UnifiedPersonProfile;
      }
      
      const { data: newPerson, error: createError } = await supabase
        .from('unified_person_profiles')
        .insert(data as any)
        .select()
        .single();
        
      if (createError) throw createError;
      return newPerson as UnifiedPersonProfile;
      
    } catch (err) {
      console.error('Error creating/finding person profile:', err);
      setError(err instanceof Error ? err.message : 'Failed to create person profile');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const checkInPerson = async (formData: CheckInFormData, locationId: string): Promise<AccessSession | null> => {
    try {
      setLoading(true);
      
      const personProfile = await createOrFindPersonProfile({
        person_type: formData.person_type,
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        phone_number: formData.phone_number,
        company: formData.company
      });
      
      if (!personProfile) {
        throw new Error('Failed to create person profile');
      }
      
      const { data: session, error } = await supabase
        .from('access_sessions')
        .insert({
          person_profile_id: personProfile.id,
          workspace_location_id: locationId,
          session_type: formData.session_type,
          purpose_of_visit: formData.purpose_of_visit,
          host_name: formData.host_name,
          expected_duration_minutes: formData.expected_duration_minutes,
          service_id: formData.service_id,
          location_area: formData.location_area,
          notes: formData.notes,
          access_method: formData.qr_code ? 'qr_code' : 'manual'
        })
        .select()
        .single();
        
      if (error) throw error;
      
      toast.success(`${personProfile.first_name} ${personProfile.last_name} checked in successfully`);
      return session as AccessSession;
      
    } catch (err) {
      console.error('Error checking in person:', err);
      setError(err instanceof Error ? err.message : 'Failed to check in');
      toast.error('Failed to check in');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const checkOutPerson = async (sessionId: string): Promise<boolean> => {
    try {
      setLoading(true);
      
      const { error } = await supabase
        .from('access_sessions')
        .update({
          check_out_time: new Date().toISOString(),
          status: 'completed'
        })
        .eq('id', sessionId);
        
      if (error) throw error;
      
      toast.success('Person checked out successfully');
      return true;
      
    } catch (err) {
      console.error('Error checking out person:', err);
      setError(err instanceof Error ? err.message : 'Failed to check out');
      toast.error('Failed to check out');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getActiveSessions = async (locationId?: string): Promise<AccessSession[]> => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('access_sessions')
        .select('*')
        .eq('status', 'active')
        .order('check_in_time', { ascending: false });
        
      if (locationId) {
        query = query.eq('workspace_location_id', locationId);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      return (data || []) as AccessSession[];
      
    } catch (err) {
      console.error('Error fetching active sessions:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch active sessions');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const getDashboardStats = async (locationId?: string): Promise<UniversalAccessDashboardStats | null> => {
    try {
      setLoading(true);
      
      const { count: activeVisitors } = await supabase
        .from('access_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active')
        .eq('session_type', 'visitor_access');
        
      const { count: activeClients } = await supabase
        .from('access_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active')
        .in('session_type', ['client_access', 'service_usage']);
        
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      
      const { count: todayProspects } = await supabase
        .from('access_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('session_type', 'prospect_tour')
        .gte('check_in_time', todayStart.toISOString());
        
      const { count: totalAccessSessions } = await supabase
        .from('access_sessions')
        .select('*', { count: 'exact', head: true })
        .gte('check_in_time', todayStart.toISOString());
        
      const { data: recentSessions } = await supabase
        .from('access_sessions')
        .select('*')
        .order('check_in_time', { ascending: false })
        .limit(10);
      
      return {
        activeVisitors: activeVisitors || 0,
        activeClients: activeClients || 0,
        todayProspects: todayProspects || 0,
        totalAccessSessions: totalAccessSessions || 0,
        averageVisitDuration: 0,
        topServices: [],
        recentSessions: (recentSessions || []) as AccessSession[]
      };
      
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard stats');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createOrFindPersonProfile,
    checkInPerson,
    checkOutPerson,
    getActiveSessions,
    getDashboardStats
  };
};