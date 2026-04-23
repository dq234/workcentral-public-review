
import React from 'react';
import { 
  Card, 
  CardContent 
} from '@/components/ui/card';
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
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
  FileText,
  Eye, 
  Upload
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';

const assignmentSchema = z.object({
  instructions: z.string().min(1, { message: "Instructions are required" }),
  criteria: z.string().optional(),
  total_points: z.coerce.number().int().positive({ message: "Please enter a positive number" }),
  submission_type: z.enum(["text", "file", "link"]),
  due_days: z.coerce.number().int().min(0).optional(),
});

interface AssignmentLessonEditorProps {
  initialData?: {
    instructions?: string;
    criteria?: string;
    total_points?: number;
    submission_type?: string;
    due_days?: number;
  };
  onChange: (data: any) => void;
}

const AssignmentLessonEditor: React.FC<AssignmentLessonEditorProps> = ({ initialData, onChange }) => {
  const form = useForm({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      instructions: initialData?.instructions || '',
      criteria: initialData?.criteria || '',
      total_points: initialData?.total_points || 100,
      submission_type: (initialData?.submission_type as any) || 'text',
      due_days: initialData?.due_days || 7,
    },
  });
  
  // Fix the type signature to only accept valid field names from the schema
  const onFormChange = (
    field: "instructions" | "criteria" | "total_points" | "submission_type" | "due_days", 
    value: any
  ) => {
    // Update form values
    form.setValue(field, value);
    
    // Update parent component
    const formData = form.getValues();
    onChange(formData);
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <div className="space-y-4">
          <Tabs defaultValue="instructions">
            <TabsList className="mb-4">
              <TabsTrigger value="instructions">
                <FileText className="h-4 w-4 mr-2" />
                Instructions
              </TabsTrigger>
              <TabsTrigger value="preview">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="instructions">
              <FormField
                control={form.control}
                name="instructions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assignment Instructions</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Enter detailed instructions for the assignment..." 
                        className="min-h-[200px]"
                        {...field}
                        onChange={(e) => onFormChange('instructions', e.target.value)}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide clear instructions on what students need to do
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
            
            <TabsContent value="preview">
              <Card>
                <CardContent className="p-6">
                  {form.watch('instructions') ? (
                    <SafeHtml 
                      content={form.watch('instructions')} 
                      className="prose max-w-none"
                      options={{
                        allowedTags: ['p', 'br', 'strong', 'em', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'blockquote', 'code', 'pre'],
                        maxLength: 10000
                      }}
                    />
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                      No instructions to preview yet. Start writing in the Instructions tab.
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          
          <FormField
            control={form.control}
            name="criteria"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Grading Criteria (Optional)</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Describe how the assignment will be graded..." 
                    {...field}
                    onChange={(e) => onFormChange('criteria', e.target.value)}
                  />
                </FormControl>
                <FormDescription>
                  Explain how points will be awarded
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="total_points"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Points</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      {...field}
                      onChange={(e) => onFormChange('total_points', e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="due_days"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Days to Complete</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      {...field}
                      onChange={(e) => onFormChange('due_days', e.target.value)}
                    />
                  </FormControl>
                  <FormDescription>
                    Number of days after enrollment
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          <FormField
            control={form.control}
            name="submission_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Submission Type</FormLabel>
                <div className="grid grid-cols-3 gap-4">
                  <Card 
                    className={`cursor-pointer border-2 p-2 hover:bg-muted ${
                      field.value === 'text' ? 'border-primary' : 'border-transparent'
                    }`}
                    onClick={() => onFormChange('submission_type', 'text')}
                  >
                    <CardContent className="p-4 text-center">
                      <FileText className="h-12 w-12 mx-auto mb-2" />
                      <p className="font-medium">Text</p>
                      <p className="text-xs text-muted-foreground">Written response</p>
                    </CardContent>
                  </Card>
                  
                  <Card 
                    className={`cursor-pointer border-2 p-2 hover:bg-muted ${
                      field.value === 'file' ? 'border-primary' : 'border-transparent'
                    }`}
                    onClick={() => onFormChange('submission_type', 'file')}
                  >
                    <CardContent className="p-4 text-center">
                      <Upload className="h-12 w-12 mx-auto mb-2" />
                      <p className="font-medium">File</p>
                      <p className="text-xs text-muted-foreground">Upload document</p>
                    </CardContent>
                  </Card>
                  
                  <Card 
                    className={`cursor-pointer border-2 p-2 hover:bg-muted ${
                      field.value === 'link' ? 'border-primary' : 'border-transparent'
                    }`}
                    onClick={() => onFormChange('submission_type', 'link')}
                  >
                    <CardContent className="p-4 text-center">
                      <FileText className="h-12 w-12 mx-auto mb-2" />
                      <p className="font-medium">Link</p>
                      <p className="text-xs text-muted-foreground">External URL</p>
                    </CardContent>
                  </Card>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="flex items-center justify-between p-4 border rounded-md">
            <div>
              <h4 className="font-medium">Resources</h4>
              <p className="text-sm text-muted-foreground">Attach files for students to reference</p>
            </div>
            <Button disabled variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Add Files
            </Button>
          </div>
        </div>
      </Form>
    </div>
  );
};

export default AssignmentLessonEditor;
