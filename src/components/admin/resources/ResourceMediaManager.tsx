import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Camera, 
  Play, 
  RotateCcw, 
  Plus, 
  Trash2, 
  GripVertical,
  Star,
  Upload,
  Link as LinkIcon,
  X
} from 'lucide-react';
import { MediaItem, MediaType, normalizeGallery, ResourceGallery } from '@/types/media';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ResourceMediaManagerProps {
  gallery: any;
  onGalleryChange: (gallery: ResourceGallery) => void;
  resourceId: string;
  resourceType: 'room' | 'location';
  bucketName?: string;
}

export const ResourceMediaManager: React.FC<ResourceMediaManagerProps> = ({
  gallery,
  onGalleryChange,
  resourceId,
  resourceType,
  bucketName = 'resource-media',
}) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [mediaType, setMediaType] = useState<MediaType>('image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaCaption, setMediaCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  
  const normalizedGallery = normalizeGallery(gallery);
  const { items, hero_index = 0 } = normalizedGallery;
  
  const getMediaTypeIcon = (type: MediaType) => {
    switch (type) {
      case 'video': return <Play className="h-4 w-4" />;
      case 'tour_360': return <RotateCcw className="h-4 w-4" />;
      default: return <Camera className="h-4 w-4" />;
    }
  };
  
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setUploading(true);
    const newItems: MediaItem[] = [...items];
    
    try {
      for (const file of Array.from(files)) {
        // Generate unique file path
        const fileExt = file.name.split('.').pop();
        const fileName = `${resourceType}/${resourceId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from(bucketName)
          .upload(fileName, file);
        
        if (uploadError) {
          console.error('Upload error:', uploadError);
          toast.error(`Failed to upload ${file.name}`);
          continue;
        }
        
        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from(bucketName)
          .getPublicUrl(fileName);
        
        newItems.push({
          type: 'image',
          url: publicUrl,
          order: newItems.length,
        });
      }
      
      onGalleryChange({
        items: newItems,
        hero_index: normalizedGallery.hero_index,
      });
      
      toast.success(`Uploaded ${files.length} image(s)`);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload images');
    } finally {
      setUploading(false);
      // Reset input
      e.target.value = '';
    }
  };
  
  const handleAddMediaUrl = () => {
    if (!mediaUrl.trim()) {
      toast.error('Please enter a URL');
      return;
    }
    
    const newItems: MediaItem[] = [
      ...items,
      {
        type: mediaType,
        url: mediaUrl.trim(),
        caption: mediaCaption.trim() || undefined,
        order: items.length,
      },
    ];
    
    onGalleryChange({
      items: newItems,
      hero_index: normalizedGallery.hero_index,
    });
    
    setMediaUrl('');
    setMediaCaption('');
    setIsAddDialogOpen(false);
    toast.success(`Added ${mediaType === 'tour_360' ? '360° tour' : mediaType}`);
  };
  
  const handleRemoveMedia = (index: number) => {
    const newItems = items.filter((_, i) => i !== index).map((item, i) => ({ ...item, order: i }));
    const newHeroIndex = hero_index >= newItems.length ? 0 : (hero_index > index ? hero_index - 1 : hero_index);
    
    onGalleryChange({
      items: newItems,
      hero_index: newHeroIndex,
    });
  };
  
  const handleSetHero = (index: number) => {
    onGalleryChange({
      items,
      hero_index: index,
    });
  };
  
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };
  
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    
    const newItems = [...items];
    const draggedItem = newItems[draggedIndex];
    newItems.splice(draggedIndex, 1);
    newItems.splice(index, 0, draggedItem);
    
    // Update order values
    const reorderedItems = newItems.map((item, i) => ({ ...item, order: i }));
    
    // Update hero index if it was affected
    let newHeroIndex = hero_index;
    if (draggedIndex === hero_index) {
      newHeroIndex = index;
    } else if (draggedIndex < hero_index && index >= hero_index) {
      newHeroIndex--;
    } else if (draggedIndex > hero_index && index <= hero_index) {
      newHeroIndex++;
    }
    
    onGalleryChange({
      items: reorderedItems,
      hero_index: newHeroIndex,
    });
    
    setDraggedIndex(index);
  };
  
  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <Camera className="h-4 w-4" />
            Media Gallery
          </span>
          <div className="flex gap-2">
            {/* File Upload Button */}
            <Button variant="outline" size="sm" disabled={uploading} asChild>
              <label className="cursor-pointer">
                <Upload className="h-4 w-4 mr-1" />
                {uploading ? 'Uploading...' : 'Upload Images'}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
              </label>
            </Button>
            
            {/* Add URL Dialog */}
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <LinkIcon className="h-4 w-4 mr-1" />
                  Add URL
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Media by URL</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Media Type</Label>
                    <Select value={mediaType} onValueChange={(v) => setMediaType(v as MediaType)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="image">
                          <span className="flex items-center gap-2">
                            <Camera className="h-4 w-4" /> Image URL
                          </span>
                        </SelectItem>
                        <SelectItem value="video">
                          <span className="flex items-center gap-2">
                            <Play className="h-4 w-4" /> Video (YouTube/Vimeo)
                          </span>
                        </SelectItem>
                        <SelectItem value="tour_360">
                          <span className="flex items-center gap-2">
                            <RotateCcw className="h-4 w-4" /> 360° Tour (Matterport/Kuula)
                          </span>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>
                      {mediaType === 'video' && 'Video URL (YouTube or Vimeo link)'}
                      {mediaType === 'tour_360' && '360° Tour Embed URL'}
                      {mediaType === 'image' && 'Image URL'}
                    </Label>
                    <Input
                      placeholder={
                        mediaType === 'video' 
                          ? 'https://youtube.com/watch?v=...' 
                          : mediaType === 'tour_360'
                          ? 'https://my.matterport.com/show/?m=...'
                          : 'https://example.com/image.jpg'
                      }
                      value={mediaUrl}
                      onChange={(e) => setMediaUrl(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Caption (optional)</Label>
                    <Textarea
                      placeholder="Describe this media..."
                      value={mediaCaption}
                      onChange={(e) => setMediaCaption(e.target.value)}
                      rows={2}
                    />
                  </div>
                  
                  <Button onClick={handleAddMediaUrl} className="w-full">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Media
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground">
            <Camera className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">No media added yet</p>
            <p className="text-sm">Upload images or add video/360° tour URLs</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {items.map((item, index) => (
              <div
                key={index}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={cn(
                  'relative group rounded-lg overflow-hidden border-2 transition-all aspect-video bg-muted',
                  draggedIndex === index ? 'opacity-50' : '',
                  index === hero_index ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-muted-foreground/30'
                )}
              >
                {/* Thumbnail */}
                <img
                  src={item.type === 'image' ? item.url : (item.thumbnail || '/placeholder.svg')}
                  alt={item.caption || `Media ${index + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/placeholder.svg';
                  }}
                />
                
                {/* Type Badge */}
                {item.type !== 'image' && (
                  <div className="absolute top-1 left-1 bg-black/70 text-white px-1.5 py-0.5 rounded text-xs flex items-center gap-1">
                    {getMediaTypeIcon(item.type)}
                    {item.type === 'video' ? 'Video' : '360°'}
                  </div>
                )}
                
                {/* Hero Badge */}
                {index === hero_index && (
                  <Badge className="absolute top-1 right-1 bg-primary text-xs px-1.5 py-0.5">
                    <Star className="h-3 w-3 mr-0.5 fill-current" />
                    Hero
                  </Badge>
                )}
                
                {/* Hover Actions */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <GripVertical className="absolute left-2 top-2 h-4 w-4 text-white cursor-grab" />
                  
                  {index !== hero_index && (
                    <Button 
                      size="sm" 
                      variant="secondary"
                      className="h-7 text-xs"
                      onClick={() => handleSetHero(index)}
                    >
                      <Star className="h-3 w-3 mr-1" />
                      Set Hero
                    </Button>
                  )}
                  
                  <Button
                    size="sm"
                    variant="destructive"
                    className="h-7 text-xs"
                    onClick={() => handleRemoveMedia(index)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {items.length > 0 && (
          <p className="text-xs text-muted-foreground mt-3">
            Drag to reorder. The hero image will be shown first in galleries.
          </p>
        )}
      </CardContent>
    </Card>
  );
};
