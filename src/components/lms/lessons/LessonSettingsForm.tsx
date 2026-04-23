
import React from 'react';
import { Input } from "@/components/ui/input";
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
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  VideoIcon, 
  FileTextIcon, 
  BookIcon, 
  FileQuestion, 
  Calendar
} from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { LessonFormValues } from "@/types/lms";

interface LessonSettingsFormProps {
  form: UseFormReturn<LessonFormValues>;
  sections: { id: string; title: string; course_title: string }[];
  onSubmit: (values: LessonFormValues) => void;
}

const LessonSettingsForm: React.FC<LessonSettingsFormProps> = ({ 
  form, 
  sections,
  onSubmit 
}) => {
  return (
    <Form {...form}>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lesson Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter lesson title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Brief description of the lesson" 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="section_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Course Section</FormLabel>
              <Select 
                onValueChange={field.onChange} 
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a section" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {sections.map((section) => (
                    <SelectItem key={section.id} value={section.id}>
                      {section.title} ({section.course_title})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="lesson_type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lesson Type</FormLabel>
              <Select 
                onValueChange={field.onChange} 
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a lesson type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="video">
                    <div className="flex items-center">
                      <VideoIcon className="h-4 w-4 mr-2 text-blue-500" />
                      Video
                    </div>
                  </SelectItem>
                  <SelectItem value="text">
                    <div className="flex items-center">
                      <FileTextIcon className="h-4 w-4 mr-2 text-green-500" />
                      Text
                    </div>
                  </SelectItem>
                  <SelectItem value="quiz">
                    <div className="flex items-center">
                      <FileQuestion className="h-4 w-4 mr-2 text-purple-500" />
                      Quiz
                    </div>
                  </SelectItem>
                  <SelectItem value="assignment">
                    <div className="flex items-center">
                      <BookIcon className="h-4 w-4 mr-2 text-orange-500" />
                      Assignment
                    </div>
                  </SelectItem>
                  <SelectItem value="workshop">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-red-500" />
                      Live Workshop
                    </div>
                  </SelectItem>
                  <SelectItem value="resource">
                    <div className="flex items-center">
                      <FileTextIcon className="h-4 w-4 mr-2 text-gray-500" />
                      Resource
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                The type determines how the lesson content will be presented
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="position"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Position</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="1"
                    {...field} 
                  />
                </FormControl>
                <FormDescription>
                  Order in the section
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="duration"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Duration (minutes)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="0"
                    {...field} 
                  />
                </FormControl>
                <FormDescription>
                  Estimated completion time
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="is_free"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Free Preview</FormLabel>
                <FormDescription>
                  Make this lesson available as a free preview
                </FormDescription>
              </div>
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
};

export default LessonSettingsForm;
