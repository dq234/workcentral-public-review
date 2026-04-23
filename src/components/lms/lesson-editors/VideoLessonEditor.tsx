
import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardDescription 
} from '@/components/ui/card';
import { 
  Alert, 
  AlertDescription 
} from '@/components/ui/alert';
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { 
  VideoIcon, 
  Upload, 
  AlertTriangle 
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const videoSchema = z.object({
  media_url: z.string().url({ message: "Please enter a valid URL" }),
  thumbnail_url: z.string().url({ message: "Please enter a valid URL" }).optional().or(z.literal('')),
});

interface VideoLessonEditorProps {
  initialData?: {
    media_url?: string;
    thumbnail_url?: string;
  };
  onChange: (data: any) => void;
}

const VideoLessonEditor: React.FC<VideoLessonEditorProps> = ({ initialData, onChange }) => {
  const [videoPreview, setVideoPreview] = useState<string | null>(initialData?.media_url || null);
  
  const form = useForm({
    resolver: zodResolver(videoSchema),
    defaultValues: {
      media_url: initialData?.media_url || '',
      thumbnail_url: initialData?.thumbnail_url || '',
    },
  });
  
  // Fix the type signature to only accept valid field names
  const onFormChange = (field: "media_url" | "thumbnail_url", value: string) => {
    // Update form values
    form.setValue(field, value);
    
    // Update parent component
    const formData = form.getValues();
    onChange(formData);
    
    // Update preview if media_url
    if (field === 'media_url') {
      setVideoPreview(value);
    }
  };

  return (
    <div className="space-y-6">
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          For best results, upload your video to a service like YouTube or Vimeo and paste the embed URL here.
        </AlertDescription>
      </Alert>
      
      <Form {...form}>
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="media_url"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Video URL</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="https://example.com/video.mp4 or https://youtube.com/embed/..." 
                    {...field}
                    onChange={(e) => onFormChange('media_url', e.target.value)}
                  />
                </FormControl>
                <FormDescription>
                  Enter the URL of your video or embed code
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="thumbnail_url"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Thumbnail URL (optional)</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="https://example.com/thumbnail.jpg" 
                    {...field}
                    onChange={(e) => onFormChange('thumbnail_url', e.target.value)}
                  />
                </FormControl>
                <FormDescription>
                  A preview image for the video
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <Button type="button" variant="outline" className="w-full">
                <Upload className="mr-2 h-4 w-4" />
                Upload Video File
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">
                File upload functionality will be implemented soon
              </p>
            </div>
            
            <div className="flex-1">
              <Button type="button" variant="outline" className="w-full">
                <Upload className="mr-2 h-4 w-4" />
                Upload Thumbnail
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">
                File upload functionality will be implemented soon
              </p>
            </div>
          </div>
        </div>
      </Form>
      
      {videoPreview && (
        <Card className="mt-4">
          <CardContent className="p-4">
            <CardDescription className="mb-2">Video Preview</CardDescription>
            <div className="rounded overflow-hidden aspect-video bg-muted flex items-center justify-center">
              {videoPreview.includes('youtube.com') || videoPreview.includes('vimeo.com') ? (
                <iframe
                  src={videoPreview}
                  className="w-full h-full"
                  allowFullScreen
                  title="Video preview"
                ></iframe>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center">
                  <VideoIcon className="h-12 w-12 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mt-2">Video will be displayed here</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default VideoLessonEditor;
