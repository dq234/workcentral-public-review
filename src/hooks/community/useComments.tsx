import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { communityService, Comment, CreateCommentData } from '@/services/workspace/community/communityService';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';

export const useComments = (postId: string) => {
  return useQuery({
    queryKey: ['comments', postId],
    queryFn: () => communityService.getComments(postId),
    enabled: !!postId,
  });
};

export const useCreateComment = () => {
  const queryClient = useQueryClient();
  const { activeWorkspace } = useWorkspace();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: Omit<CreateCommentData, 'author_id' | 'workspace_id'>) =>
      communityService.createComment({
        ...data,
        author_id: user?.id!,
        workspace_id: activeWorkspace?.id,
      }),
    onSuccess: (newComment) => {
      queryClient.invalidateQueries({ queryKey: ['comments', newComment.post_id] });
      queryClient.invalidateQueries({ queryKey: ['posts'] }); // Update comment count
      toast({
        title: 'Comment added',
        description: 'Your comment has been posted successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to post comment. Please try again.',
        variant: 'destructive',
      });
      console.error('Error creating comment:', error);
    },
  });
};

export const useUpdateComment = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Comment> }) =>
      communityService.updateComment(id, updates),
    onSuccess: (updatedComment) => {
      queryClient.invalidateQueries({ queryKey: ['comments', updatedComment.post_id] });
      toast({
        title: 'Comment updated',
        description: 'Your comment has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to update comment. Please try again.',
        variant: 'destructive',
      });
      console.error('Error updating comment:', error);
    },
  });
};

export const useDeleteComment = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, postId }: { id: string; postId: string }) =>
      communityService.deleteComment(id),
    onSuccess: (_, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['posts'] }); // Update comment count
      toast({
        title: 'Comment deleted',
        description: 'Your comment has been deleted successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to delete comment. Please try again.',
        variant: 'destructive',
      });
      console.error('Error deleting comment:', error);
    },
  });
};