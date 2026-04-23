import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  MoreHorizontal,
  ThumbsUp,
  Star,
  Lightbulb,
  PartyPopper,
  HandHeart,
  Hash,
  ExternalLink,
  Calendar,
  Briefcase,
  Clock,
  Eye,
  Pin,
  Lock
} from 'lucide-react';
import { Post } from '@/services/workspace/community/communityService';
import { useAuth } from '@/hooks/useAuth';
import { useComments } from '@/hooks/community/useComments';
import { useReactionCounts, useUserReaction, useToggleReaction } from '@/hooks/community/useReactions';
import CommentsList from './CommentsList';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
}

const REACTION_ICONS = {
  like: ThumbsUp,
  love: Heart,
  insightful: Lightbulb,
  helpful: Star,
  celebrate: PartyPopper,
  support: HandHeart,
};

const POST_TYPE_ICONS = {
  text: MessageSquare,
  image: Eye,
  link: ExternalLink,
  poll: MoreHorizontal,
  event_announcement: Calendar,
  job_posting: Briefcase,
  question: MessageSquare,
};

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const [showComments, setShowComments] = useState(false);
  const { user } = useAuth();
  
  const { data: comments } = useComments(post.id);
  const { counts: reactionCounts, totalCount: totalReactions } = useReactionCounts('post', post.id);
  const { hasReacted: hasLiked } = useUserReaction('post', post.id, 'like');
  const toggleReaction = useToggleReaction();

  const PostTypeIcon = POST_TYPE_ICONS[post.post_type] || MessageSquare;
  const isAuthor = user?.id === post.author_id;

  const handleReaction = (reactionType: keyof typeof REACTION_ICONS) => {
    const isCurrentlyReacted = hasLiked && reactionType === 'like';
    
    toggleReaction.mutate({
      targetType: 'post',
      targetId: post.id,
      reactionType,
      isAdding: !isCurrentlyReacted,
    });
  };

  const formatTimeAgo = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  };

  const renderPostContent = () => {
    switch (post.post_type) {
      case 'link':
        const linkUrl = post.metadata?.url;
        return (
          <div className="space-y-3">
            {post.content && <p className="text-sm">{post.content}</p>}
            {linkUrl && (
              <Card className="bg-muted/50">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ExternalLink className="h-4 w-4" />
                    <a 
                      href={linkUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline truncate"
                    >
                      {linkUrl}
                    </a>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );
      
      case 'job_posting':
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Briefcase className="h-4 w-4" />
              <span>Job Posting</span>
            </div>
            {post.content && <p className="text-sm">{post.content}</p>}
          </div>
        );
      
      case 'event_announcement':
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Event Announcement</span>
            </div>
            {post.content && <p className="text-sm">{post.content}</p>}
          </div>
        );
      
      default:
        return post.content && <p className="text-sm whitespace-pre-wrap">{post.content}</p>;
    }
  };

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src="" />
              <AvatarFallback>
                {post.author_id.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-sm">Member</h4>
                <Badge variant="outline" className="text-xs">
                  <PostTypeIcon className="h-3 w-3 mr-1" />
                  {post.post_type.replace('_', ' ')}
                </Badge>
                {post.is_pinned && (
                  <Pin className="h-3 w-3 text-muted-foreground" />
                )}
                {post.is_locked && (
                  <Lock className="h-3 w-3 text-muted-foreground" />
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>{formatTimeAgo(post.created_at)}</span>
                <span>•</span>
                <Eye className="h-3 w-3" />
                <span>{post.view_count} views</span>
              </div>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </DropdownMenuItem>
              {isAuthor && (
                <>
                  <DropdownMenuItem>Edit</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Title */}
        <h3 className="text-lg font-semibold leading-tight">{post.title}</h3>

        {/* Content */}
        {renderPostContent()}

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                <Hash className="h-3 w-3 mr-1" />
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-4">
            {/* Reactions */}
            <div className="flex items-center gap-1">
              <Button
                variant={hasLiked ? "default" : "ghost"}
                size="sm"
                onClick={() => handleReaction('like')}
                className={hasLiked ? "text-white" : ""}
              >
                <ThumbsUp className={`h-4 w-4 mr-1 ${hasLiked ? 'fill-current' : ''}`} />
                {reactionCounts.like || 0}
              </Button>
              
              {totalReactions > (reactionCounts.like || 0) && (
                <span className="text-sm text-muted-foreground">
                  +{totalReactions - (reactionCounts.like || 0)}
                </span>
              )}
            </div>

            {/* Comments */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
            >
              <MessageSquare className="h-4 w-4 mr-1" />
              {post.comment_count}
            </Button>

            {/* Share */}
            <Button variant="ghost" size="sm">
              <Share2 className="h-4 w-4 mr-1" />
              Share
            </Button>
          </div>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="pt-4 border-t">
            <CommentsList postId={post.id} comments={comments || []} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PostCard;