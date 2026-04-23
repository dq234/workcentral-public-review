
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ContentItem } from '../../types';

interface CreateContentItemDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateContent: (item: ContentItem) => void;
}

const CreateContentItemDialog: React.FC<CreateContentItemDialogProps> = ({
  isOpen,
  onClose,
  onCreateContent
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'blog' | 'video' | 'email' | 'graphic' | 'social' | 'other'>('blog');
  const [status, setStatus] = useState<'notStarted' | 'inProgress' | 'review' | 'complete' | 'onHold'>('notStarted');
  const [dueDate, setDueDate] = useState('');
  const [assignee, setAssignee] = useState('');
  const [tags, setTags] = useState('');
  
  const handleSubmit = () => {
    if (!title || !dueDate || !assignee) return;
    
    const newContentItem: ContentItem = {
      id: '', // Will be set by parent component
      title,
      type,
      status,
      dueDate,
      assignee,
      tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '')
    };
    
    onCreateContent(newContentItem);
    resetForm();
  };
  
  const resetForm = () => {
    setTitle('');
    setType('blog');
    setStatus('notStarted');
    setDueDate('');
    setAssignee('');
    setTags('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create Content Item</DialogTitle>
          <DialogDescription>
            Add a new content item to your content calendar.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Content Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Blog Post: Summer Marketing Tips"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="type">Content Type</Label>
              <Select value={type} onValueChange={(value: any) => setType(value)}>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="blog">Blog</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="graphic">Graphic</SelectItem>
                  <SelectItem value="social">Social Media</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={(value: any) => setStatus(value)}>
                <SelectTrigger id="status">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="notStarted">Not Started</SelectItem>
                  <SelectItem value="inProgress">In Progress</SelectItem>
                  <SelectItem value="review">In Review</SelectItem>
                  <SelectItem value="complete">Complete</SelectItem>
                  <SelectItem value="onHold">On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="dueDate">Due Date</Label>
            <Input
              id="dueDate"
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="assignee">Assignee</Label>
            <Input
              id="assignee"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="John Smith"
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="tags">Tags (comma separated)</Label>
            <Input
              id="tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="blog, summer, marketing"
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>Create Content Item</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateContentItemDialog;
