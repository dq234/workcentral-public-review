import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface ReturningVisitorData {
  first_name: string;
  last_name: string;
  email: string;
  company: string;
  phone: string | null;
  host_name: string | null;
  host_id: string | null;
  location_id: string;
  visitor_type: string;
  last_visit: string;
}

export const useReturningVisitor = (email: string) => {
  const { data: lastVisit, isLoading } = useQuery({
    queryKey: ['returning-visitor', email],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reception_visitors')
        .select('*')
        .eq('email', email)
        .order('check_in_time', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        const metadata = (data.metadata as any) || {};
        const locationContext = (data as any).location_context || {};
        return {
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          company: data.company || '',
          phone: data.phone || null,
          host_name: data.host_name || null,
          host_id: metadata?.host_id || null,
          location_id: locationContext?.locationName || '',
          visitor_type: data.visitor_type || 'business',
          last_visit: data.check_in_time
        } as ReturningVisitorData;
      }
      
      return null;
    },
    enabled: email.includes('@') && email.length > 5,
    staleTime: 1000 * 60 * 5 // Cache for 5 minutes
  });

  const { data: visitCount } = useQuery({
    queryKey: ['visitor-count', email],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('reception_visitors')
        .select('*', { count: 'exact', head: true })
        .eq('email', email);

      if (error) throw error;
      return count || 0;
    },
    enabled: !!lastVisit && email.includes('@')
  });

  return {
    isReturningVisitor: !!lastVisit,
    lastVisitData: lastVisit,
    visitCount: visitCount || 0,
    isLoading
  };
};
