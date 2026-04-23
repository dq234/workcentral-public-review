
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';
import { useTaskAnalytics } from '@/hooks/useTaskAnalytics';

const createWorkspaceSchema = z.object({
  name: z.string().min(2, 'Workspace name must be at least 2 characters'),
  description: z.string().optional(),
});

type CreateWorkspaceFormData = z.infer<typeof createWorkspaceSchema>;

interface CreateWorkspaceFormProps {
  onSuccess?: () => void;
}

const CreateWorkspaceForm: React.FC<CreateWorkspaceFormProps> = ({ onSuccess }) => {
  const { createWorkspace } = useWorkspace();
  const { taskStart, taskComplete } = useTaskAnalytics();
  const form = useForm<CreateWorkspaceFormData>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const onSubmit = async (data: CreateWorkspaceFormData) => {
    try {
      taskStart('create_workspace', { name: data.name });
      // Ensure name is provided as required by the mutation
      const workspaceData = {
        name: data.name || '',
        description: data.description,
      };
      
      await createWorkspace.mutateAsync(workspaceData);
      toast.success('Workspace created successfully');
      taskComplete('create_workspace', { name: data.name });
      form.reset();
      onSuccess?.();
    } catch (error) {
      toast.error('Failed to create workspace');
      console.error('Error creating workspace:', error);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Workspace Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter workspace name" {...field} />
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
              <FormLabel>Description (Optional)</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Describe your workspace"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button 
            type="submit" 
            disabled={createWorkspace.isPending}
            className="w-full"
          >
            {createWorkspace.isPending ? 'Creating...' : 'Create Workspace'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default CreateWorkspaceForm;
