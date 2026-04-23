import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Heart, 
  MessageSquare, 
  MoreHorizontal, 
  Reply,
  ThumbsUp,
  Clock
} from 'lucide-react';
import { Comment } from '@/services/workspace/community/communityService';
import { useAuth } from '@/hooks/useAuth';
import { useCreateComment } from '@/hooks/community/useComments';
import { useUserReaction, useToggleReaction } from '@/hooks/community/useReactions';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';

interface CommentsListProps {
  postId: string;
  comments: Comment[];
}

interface CommentItemProps {
  comment: Comment;
  onReply?: (commentId: string) => void;
}

const CommentItem: React.FC<CommentItemProps> = ({ comment, onReply }) => {
  const { user } = useAuth();
  const { hasReacted: hasLiked } = useUserReaction('comment', comment.id, 'like');
  const toggleReaction = useToggleReaction();
  
  const isAuthor = user?.id === comment.author_id;

  const handleLike = () => {
    toggleReaction.mutate({
      targetType: 'comment',
      targetId: comment.id,
      reactionType: 'like',
      isAdding: !hasLiked,
    });
  };

  const formatTimeAgo = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  };

  return (
    <div className="flex gap-3 py-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src="" />
        <AvatarFallback>
          {comment.author_id.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 space-y-2">
        <div className="bg-muted rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">Member</span>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>{formatTimeAgo(comment.created_at)}</span>
              </div>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Report</DropdownMenuItem>
                {isAuthor && (
                  <>
                    <DropdownMenuItem>Edit</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLike}
            className={`h-auto p-0 ${hasLiked ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <ThumbsUp className={`h-3 w-3 mr-1 ${hasLiked ? 'fill-current' : ''}`} />
            <span className="text-xs">{comment.like_count}</span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onReply?.(comment.id)}
            className="h-auto p-0 text-muted-foreground hover:text-primary"
          >
            <Reply className="h-3 w-3 mr-1" />
            <span className="text-xs">Reply</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

const CommentsList: React.FC<CommentsListProps> = ({ postId, comments }) => {
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [showAllComments, setShowAllComments] = useState(false);
  
  const { user } = useAuth();
  const createComment = useCreateComment();

  const handleSubmitComment = async (parentId?: string) => {
    if (!newComment.trim()) return;

    try {
      await createComment.mutateAsync({
        post_id: postId,
        content: newComment.trim(),
        parent_id: parentId,
      });
      
      setNewComment('');
      setReplyingTo(null);
    } catch (error) {
      console.error('Error creating comment:', error);
    }
  };

  const handleReply = (commentId: string) => {
    setReplyingTo(commentId);
  };

  // Separate top-level comments and replies
  const topLevelComments = comments.filter(comment => !comment.parent_id);
  const replies = comments.filter(comment => comment.parent_id);
  
  const displayComments = showAllComments ? topLevelComments : topLevelComments.slice(0, 3);

  return (
    <div className="space-y-4">
      {/* New Comment Form */}
      <div className="flex gap-3">
        <Avatar className="h-8 w-8">
          <AvatarImage src={user?.user_metadata?.avatar_url} />
          <AvatarFallback>
            {user?.email?.charAt(0).toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1 space-y-2">
          <Textarea
            placeholder="Write a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            className="resize-none"
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setNewComment('');
                setReplyingTo(null);
              }}
              disabled={!newComment.trim()}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => handleSubmitComment()}
              disabled={!newComment.trim() || createComment.isPending}
            >
              {createComment.isPending ? 'Posting...' : 'Post Comment'}
            </Button>
          </div>
        </div>
      </div>

      {/* Comments List */}
      {comments.length === 0 ? (
        <div className="text-center py-8">
          <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">No comments yet</p>
          <p className="text-xs text-muted-foreground">Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="space-y-1">
          {displayComments.map((comment) => (
            <div key={comment.id}>
              <CommentItem
                comment={comment}
                onReply={handleReply}
              />
              
              {/* Nested Replies */}
              {replies
                .filter(reply => reply.parent_id === comment.id)
                .map((reply) => (
                  <div key={reply.id} className="ml-8 border-l-2 border-muted pl-4">
                    <CommentItem comment={reply} />
                  </div>
                ))}
              
              {/* Reply Form */}
              {replyingTo === comment.id && (
                <div className="ml-8 mt-3 flex gap-3">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={user?.user_metadata?.avatar_url} />
                    <AvatarFallback className="text-xs">
                      {user?.email?.charAt(0).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 space-y-2">
                    <Textarea
                      placeholder="Write a reply..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={2}
                      className="resize-none"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setNewComment('');
                          setReplyingTo(null);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleSubmitComment(comment.id)}
                        disabled={!newComment.trim() || createComment.isPending}
                      >
                        Reply
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {/* Show More Comments Button */}
          {topLevelComments.length > 3 && !showAllComments && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAllComments(true)}
              className="w-full mt-4"
            >
              Show {topLevelComments.length - 3} more comments
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default CommentsList;