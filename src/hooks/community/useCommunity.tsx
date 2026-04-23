import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { communityService, Community, CreateCommunityData } from '@/services/workspace/community/communityService';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';

export const useCommunities = () => {
  const { activeWorkspace } = useWorkspace();
  
  return useQuery({
    queryKey: ['communities', activeWorkspace?.id],
    queryFn: () => communityService.getCommunities(activeWorkspace?.id),
    enabled: !!activeWorkspace?.id,
  });
};

export const useCommunity = (communityId: string) => {
  return useQuery({
    queryKey: ['community', communityId],
    queryFn: () => communityService.getCommunity(communityId),
    enabled: !!communityId,
  });
};

export const useCreateCommunity = () => {
  const queryClient = useQueryClient();
  const { activeWorkspace } = useWorkspace();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: Omit<CreateCommunityData, 'workspace_id' | 'created_by'>) =>
      communityService.createCommunity({
        ...data,
        workspace_id: activeWorkspace?.id,
        created_by: user?.id,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communities'] });
      toast({
        title: 'Community created',
        description: 'Your community has been created successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to create community. Please try again.',
        variant: 'destructive',
      });
      console.error('Error creating community:', error);
    },
  });
};

export const useJoinCommunity = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (communityId: string) =>
      communityService.joinCommunity(communityId, user?.id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communities'] });
      toast({
        title: 'Joined community',
        description: 'You have successfully joined the community.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to join community. Please try again.',
        variant: 'destructive',
      });
      console.error('Error joining community:', error);
    },
  });
};

export const useLeaveCommunity = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (communityId: string) =>
      communityService.leaveCommunity(communityId, user?.id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communities'] });
      toast({
        title: 'Left community',
        description: 'You have left the community.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to leave community. Please try again.',
        variant: 'destructive',
      });
      console.error('Error leaving community:', error);
    },
  });
};