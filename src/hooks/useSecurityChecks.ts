import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface WatchlistEntry {
  id: string;
  workspace_id: string;
  person_name: string;
  person_email?: string;
  person_phone?: string;
  reason: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  is_active: boolean;
  added_by?: string;
  notes?: string;
  created_at: string;
}

export const useSecurityChecks = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get workspace
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();
      return data;
    },
    enabled: !!user,
  });

  // Fetch watchlist
  const { data: watchlist = [], isLoading } = useQuery({
    queryKey: ['visitor_watchlist', profile?.workspace_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('visitor_watchlist')
        .select('*')
        .eq('workspace_id', profile.workspace_id)
        .eq('is_active', true)
        .order('severity', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as WatchlistEntry[];
    },
    enabled: !!profile?.workspace_id,
  });

  // Add to watchlist
  const addToWatchlist = useMutation({
    mutationFn: async (data: Omit<WatchlistEntry, 'id' | 'workspace_id' | 'created_at' | 'added_by'>) => {
      const { error } = await supabase
        .from('visitor_watchlist')
        .insert({
          ...data,
          workspace_id: profile.workspace_id,
          added_by: user?.id,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitor_watchlist'] });
      toast({
        title: "Added to Watchlist",
        description: "Person has been added to the security watchlist.",
      });
    },
  });

  // Remove from watchlist
  const removeFromWatchlist = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('visitor_watchlist')
        .update({ is_active: false })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitor_watchlist'] });
      toast({
        title: "Removed from Watchlist",
        description: "Person has been removed from the watchlist.",
      });
    },
  });

  // Check visitor against watchlist
  const checkVisitor = (name: string, email?: string, phone?: string) => {
    return watchlist.some(entry => {
      const nameMatch = entry.person_name.toLowerCase().includes(name.toLowerCase());
      const emailMatch = email && entry.person_email?.toLowerCase() === email.toLowerCase();
      const phoneMatch = phone && entry.person_phone === phone;
      return nameMatch || emailMatch || phoneMatch;
    });
  };

  return {
    watchlist,
    isLoading,
    addToWatchlist: addToWatchlist.mutate,
    removeFromWatchlist: removeFromWatchlist.mutate,
    checkVisitor,
    isAdding: addToWatchlist.isPending,
    isRemoving: removeFromWatchlist.isPending,
  };
};
