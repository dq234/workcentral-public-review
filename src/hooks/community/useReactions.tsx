import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { communityService, Reaction, CreateReactionData } from '@/services/workspace/community/communityService';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';

export const useReactions = (targetType: 'post' | 'comment', targetId: string) => {
  return useQuery({
    queryKey: ['reactions', targetType, targetId],
    queryFn: () => communityService.getReactions(targetType, targetId),
    enabled: !!targetId,
  });
};

export const useToggleReaction = () => {
  const queryClient = useQueryClient();
  const { activeWorkspace } = useWorkspace();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      targetType,
      targetId,
      reactionType,
      isAdding,
    }: {
      targetType: 'post' | 'comment';
      targetId: string;
      reactionType: 'like' | 'love' | 'insightful' | 'helpful' | 'celebrate' | 'support';
      isAdding: boolean;
    }) => {
      if (isAdding) {
        return communityService.addReaction({
          user_id: user?.id!,
          workspace_id: activeWorkspace?.id,
          target_type: targetType,
          target_id: targetId,
          reaction_type: reactionType,
        });
      } else {
        return communityService.removeReaction(
          targetType,
          targetId,
          user?.id!,
          reactionType
        );
      }
    },
    onSuccess: (_, { targetType, targetId }) => {
      queryClient.invalidateQueries({ queryKey: ['reactions', targetType, targetId] });
      queryClient.invalidateQueries({ queryKey: ['posts'] }); // Update like count
      queryClient.invalidateQueries({ queryKey: ['comments'] }); // Update like count
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to update reaction. Please try again.',
        variant: 'destructive',
      });
      console.error('Error toggling reaction:', error);
    },
  });
};

// Helper hook to check if user has reacted with a specific type
export const useUserReaction = (
  targetType: 'post' | 'comment',
  targetId: string,
  reactionType: 'like' | 'love' | 'insightful' | 'helpful' | 'celebrate' | 'support'
) => {
  const { user } = useAuth();
  const { data: reactions } = useReactions(targetType, targetId);

  const userReaction = reactions?.find(
    (reaction) =>
      reaction.user_id === user?.id && reaction.reaction_type === reactionType
  );

  return {
    hasReacted: !!userReaction,
    reaction: userReaction,
  };
};

// Helper hook to get reaction counts by type
export const useReactionCounts = (targetType: 'post' | 'comment', targetId: string) => {
  const { data: reactions } = useReactions(targetType, targetId);

  const counts = reactions?.reduce((acc, reaction) => {
    acc[reaction.reaction_type] = (acc[reaction.reaction_type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  const totalCount = reactions?.length || 0;

  return {
    counts,
    totalCount,
  };
};