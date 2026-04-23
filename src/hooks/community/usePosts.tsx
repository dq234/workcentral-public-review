import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { communityService, Post, CreatePostData } from '@/services/workspace/community/communityService';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';

export const usePosts = (communityId?: string, limit: number = 20, offset: number = 0) => {
  return useQuery({
    queryKey: ['posts', communityId, limit, offset],
    queryFn: () => communityService.getPosts(communityId, limit, offset),
  });
};

export const useCreatePost = () => {
  const queryClient = useQueryClient();
  const { activeWorkspace } = useWorkspace();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: Omit<CreatePostData, 'author_id' | 'workspace_id'>) =>
      communityService.createPost({
        ...data,
        author_id: user?.id!,
        workspace_id: activeWorkspace?.id,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast({
        title: 'Post created',
        description: 'Your post has been published successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to create post. Please try again.',
        variant: 'destructive',
      });
      console.error('Error creating post:', error);
    },
  });
};

export const useUpdatePost = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Post> }) =>
      communityService.updatePost(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast({
        title: 'Post updated',
        description: 'Your post has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to update post. Please try again.',
        variant: 'destructive',
      });
      console.error('Error updating post:', error);
    },
  });
};

export const useDeletePost = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id: string) => communityService.deletePost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast({
        title: 'Post deleted',
        description: 'Your post has been deleted successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to delete post. Please try again.',
        variant: 'destructive',
      });
      console.error('Error deleting post:', error);
    },
  });
};

export const useSearchPosts = (query: string, communityId?: string) => {
  return useQuery({
    queryKey: ['posts', 'search', query, communityId],
    queryFn: () => communityService.searchPosts(query, communityId),
    enabled: query.length > 2, // Only search when query is long enough
  });
};