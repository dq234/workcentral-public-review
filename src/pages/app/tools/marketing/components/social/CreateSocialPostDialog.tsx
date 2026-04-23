
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { SocialPost } from '../../types';

interface CreateSocialPostDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatePost: (post: Omit<SocialPost, 'id'>) => void;
}

const platformOptions = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'twitter', label: 'Twitter' },
  { id: 'linkedin', label: 'LinkedIn' }
];

const CreateSocialPostDialog: React.FC<CreateSocialPostDialogProps> = ({
  isOpen,
  onClose,
  onCreatePost
}) => {
  const [content, setContent] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [status, setStatus] = useState('draft');
  const [scheduledDate, setScheduledDate] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  
  const handlePlatformToggle = (platform: string) => {
    if (selectedPlatforms.includes(platform)) {
      setSelectedPlatforms(selectedPlatforms.filter(p => p !== platform));
    } else {
      setSelectedPlatforms([...selectedPlatforms, platform]);
    }
  };
  
  const handleSubmit = () => {
    if (!content || selectedPlatforms.length === 0) return;
    
    const mediaUrls = mediaUrl ? [mediaUrl] : [];
    
    const newPost: Omit<SocialPost, 'id'> = {
      content,
      platforms: selectedPlatforms,
      status: status as 'draft' | 'scheduled' | 'published',
      scheduledDate: status === 'scheduled' ? scheduledDate : undefined,
      metrics: null,
      mediaUrls
    };
    
    onCreatePost(newPost);
    resetForm();
  };
  
  const resetForm = () => {
    setContent('');
    setSelectedPlatforms([]);
    setStatus('draft');
    setScheduledDate('');
    setMediaUrl('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create Social Media Post</DialogTitle>
          <DialogDescription>
            Create a new post for your social media platforms.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="content">Post Content</Label>
            <Textarea
              id="content"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your post content here..."
            />
          </div>
          
          <div className="grid gap-2">
            <Label>Platforms</Label>
            <div className="flex flex-wrap gap-4">
              {platformOptions.map(platform => (
                <div key={platform.id} className="flex items-center space-x-2">
                  <Checkbox 
                    id={`platform-${platform.id}`}
                    checked={selectedPlatforms.includes(platform.id)}
                    onCheckedChange={() => handlePlatformToggle(platform.id)}
                  />
                  <Label htmlFor={`platform-${platform.id}`}>{platform.label}</Label>
                </div>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <select 
                id="status"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
            
            {status === 'scheduled' && (
              <div className="grid gap-2">
                <Label htmlFor="scheduledDate">Scheduled Date</Label>
                <Input
                  id="scheduledDate"
                  type="datetime-local"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                />
              </div>
            )}
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="mediaUrl">Media URL (optional)</Label>
            <Input
              id="mediaUrl"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>
            {status === 'draft' ? 'Save as Draft' : 'Schedule Post'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateSocialPostDialog;
