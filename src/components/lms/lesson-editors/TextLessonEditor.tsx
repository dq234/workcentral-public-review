
import React, { useState } from 'react';
import { Textarea } from "@/components/ui/textarea";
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
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { SafeHtml } from "@/components/ui/SafeHtml";
import { 
  Card,
  CardContent 
} from '@/components/ui/card';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, Eye } from 'lucide-react';

const textSchema = z.object({
  content: z.string().min(1, { message: "Content is required" }),
});

interface TextLessonEditorProps {
  initialData?: {
    content?: string;
  };
  onChange: (data: any) => void;
}

const TextLessonEditor: React.FC<TextLessonEditorProps> = ({ initialData, onChange }) => {
  const [activeTab, setActiveTab] = useState<string>("edit");
  
  const form = useForm({
    resolver: zodResolver(textSchema),
    defaultValues: {
      content: initialData?.content || '',
    },
  });
  
  // The issue is with the onFormChange function's type signature
  // We need to ensure it accepts only fields that exist in the form
  const onFormChange = (field: "content", value: string) => {
    // Update form values
    form.setValue(field, value);
    
    // Update parent component
    const formData = form.getValues();
    onChange(formData);
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="edit" onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="edit">
            <FileText className="h-4 w-4 mr-2" />
            Edit
          </TabsTrigger>
          <TabsTrigger value="preview">
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="edit">
          <Form {...form}>
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lesson Content</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter your lesson content here..." 
                      className="min-h-[300px]"
                      {...field}
                      onChange={(e) => onFormChange('content', e.target.value)}
                    />
                  </FormControl>
                  <FormDescription>
                    You can use markdown for formatting. Rich text editor will be implemented soon.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </Form>
        </TabsContent>
        
        <TabsContent value="preview">
          <Card>
            <CardContent className="p-6">
              {form.watch('content') ? (
                <SafeHtml 
                  content={form.watch('content')} 
                  className="prose max-w-none"
                  options={{
                    allowedTags: ['p', 'br', 'strong', 'em', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'code', 'pre', 'a', 'img'],
                    allowedAttributes: ['href', 'target', 'rel', 'src', 'alt'],
                    maxLength: 50000
                  }}
                />
              ) : (
                <div className="text-center text-muted-foreground py-12">
                  No content to preview yet. Start writing in the Edit tab.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TextLessonEditor;
