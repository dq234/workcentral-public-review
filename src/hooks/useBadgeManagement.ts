import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface Badge {
  id: string;
  workspace_id: string;
  badge_number: string;
  badge_type: string;
  status: 'available' | 'assigned' | 'lost' | 'damaged';
  assigned_to_visitor_id?: string;
  assigned_at?: string;
  returned_at?: string;
  printed_at?: string;
  notes?: string;
}

export const useBadgeManagement = () => {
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

  // Fetch badges
  const { data: badges = [], isLoading } = useQuery({
    queryKey: ['reception_badges', profile?.workspace_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reception_badges')
        .select('*')
        .eq('workspace_id', profile.workspace_id)
        .order('badge_number', { ascending: true });

      if (error) throw error;
      return data as Badge[];
    },
    enabled: !!profile?.workspace_id,
  });

  // Assign badge
  const assignBadge = useMutation({
    mutationFn: async ({ badgeId, visitorId }: { badgeId: string; visitorId: string }) => {
      const { error } = await supabase
        .from('reception_badges')
        .update({
          status: 'assigned',
          assigned_to_visitor_id: visitorId,
          assigned_at: new Date().toISOString(),
        })
        .eq('id', badgeId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_badges'] });
      toast({
        title: "Badge Assigned",
        description: "Badge successfully assigned to visitor.",
      });
    },
  });

  // Return badge
  const returnBadge = useMutation({
    mutationFn: async (badgeId: string) => {
      const { error } = await supabase
        .from('reception_badges')
        .update({
          status: 'available',
          assigned_to_visitor_id: null,
          returned_at: new Date().toISOString(),
        })
        .eq('id', badgeId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_badges'] });
      toast({
        title: "Badge Returned",
        description: "Badge is now available for assignment.",
      });
    },
  });

  // Print badge
  const printBadge = useMutation({
    mutationFn: async (badgeId: string) => {
      const { error } = await supabase
        .from('reception_badges')
        .update({ printed_at: new Date().toISOString() })
        .eq('id', badgeId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_badges'] });
      toast({
        title: "Badge Printed",
        description: "Badge has been sent to printer.",
      });
    },
  });

  const availableBadges = badges.filter(b => b.status === 'available');
  const assignedBadges = badges.filter(b => b.status === 'assigned');
  const damagedBadges = badges.filter(b => b.status === 'damaged');

  return {
    badges,
    availableBadges,
    assignedBadges,
    damagedBadges,
    isLoading,
    assignBadge: assignBadge.mutate,
    returnBadge: returnBadge.mutate,
    printBadge: printBadge.mutate,
    isAssigning: assignBadge.isPending,
    isReturning: returnBadge.isPending,
    isPrinting: printBadge.isPending,
  };
};
