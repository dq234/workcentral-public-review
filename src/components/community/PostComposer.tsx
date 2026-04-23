import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  ImageIcon, 
  Link2, 
  FileText, 
  MessageSquare, 
  Briefcase, 
  Calendar,
  X,
  Hash
} from 'lucide-react';
import { useCreatePost } from '@/hooks/community/usePosts';
import { useAuth } from '@/hooks/useAuth';
import { CreatePostData } from '@/services/workspace/community/communityService';

interface PostComposerProps {
  communityId?: string;
  onPostCreated?: () => void;
  onCancel?: () => void;
}

const POST_TYPES = [
  { value: 'text', label: 'Text Post', icon: FileText },
  { value: 'question', label: 'Question', icon: MessageSquare },
  { value: 'link', label: 'Link Share', icon: Link2 },
  { value: 'image', label: 'Image Post', icon: ImageIcon },
  { value: 'job_posting', label: 'Job Posting', icon: Briefcase },
  { value: 'event_announcement', label: 'Event', icon: Calendar },
] as const;

const PostComposer: React.FC<PostComposerProps> = ({
  communityId,
  onPostCreated,
  onCancel,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState<'text' | 'image' | 'link' | 'poll' | 'event_announcement' | 'job_posting' | 'question'>('text');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [linkUrl, setLinkUrl] = useState('');

  const { user } = useAuth();
  const createPost = useCreatePost();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !communityId) return;

    const postData: Omit<CreatePostData, 'author_id' | 'workspace_id'> = {
      community_id: communityId,
      title: title.trim(),
      content: content.trim() || undefined,
      post_type: postType,
      tags,
      metadata: postType === 'link' ? { url: linkUrl } : {},
    };

    try {
      await createPost.mutateAsync(postData);
      // Reset form
      setTitle('');
      setContent('');
      setPostType('text');
      setTags([]);
      setNewTag('');
      setLinkUrl('');
      onPostCreated?.();
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim()) && tags.length < 5) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      addTag();
    }
  };

  const selectedPostType = POST_TYPES.find(type => type.value === postType);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user?.user_metadata?.avatar_url} />
            <AvatarFallback>
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{user?.user_metadata?.full_name || user?.email}</p>
            <p className="text-sm text-muted-foreground">Creating a post</p>
          </div>
        </div>
        
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Post Type Selector */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Post Type</label>
        <Select value={postType} onValueChange={(value: any) => setPostType(value)}>
          <SelectTrigger>
            <SelectValue>
              <div className="flex items-center gap-2">
                {selectedPostType && <selectedPostType.icon className="h-4 w-4" />}
                {selectedPostType?.label}
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {POST_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                <div className="flex items-center gap-2">
                  <type.icon className="h-4 w-4" />
                  {type.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Title</label>
        <Input
          placeholder={`What's your ${postType === 'question' ? 'question' : postType}?`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={255}
        />
      </div>

      {/* Link URL for link posts */}
      {postType === 'link' && (
        <div className="space-y-2">
          <label className="text-sm font-medium">URL</label>
          <Input
            type="url"
            placeholder="https://example.com"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
          />
        </div>
      )}

      {/* Content */}
      <div className="space-y-2">
        <label className="text-sm font-medium">
          {postType === 'question' ? 'Question Details' : 'Content'}
        </label>
        <Textarea
          placeholder={
            postType === 'question' 
              ? 'Provide more details about your question...'
              : 'Share your thoughts, insights, or details...'
          }
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          className="resize-none"
        />
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Tags (optional)</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="flex items-center gap-1">
              <Hash className="h-3 w-3" />
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="ml-1 hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
        {tags.length < 5 && (
          <div className="flex gap-2">
            <Input
              placeholder="Add a tag..."
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={handleKeyPress}
              maxLength={20}
            />
            <Button
              type="button"
              variant="outline"
              onClick={addTag}
              disabled={!newTag.trim()}
            >
              Add
            </Button>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Add up to 5 tags to help others discover your post
        </p>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center pt-4">
        <div className="flex gap-2">
          <Button type="button" variant="ghost" size="sm" disabled>
            <ImageIcon className="h-4 w-4 mr-2" />
            Add Image
          </Button>
          <Button type="button" variant="ghost" size="sm" disabled>
            <Link2 className="h-4 w-4 mr-2" />
            Add Link
          </Button>
        </div>
        
        <div className="flex gap-2">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            disabled={!title.trim() || !communityId || createPost.isPending}
          >
            {createPost.isPending ? 'Publishing...' : 'Publish Post'}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default PostComposer;