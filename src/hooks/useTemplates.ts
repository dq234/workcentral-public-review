import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

// Simplified types to avoid deep instantiation issues
export interface DocumentTemplate {
  id: string;
  title: string;
  description?: string;
  category: string;
  template_data: any;
  workspace_id: string;
  created_by: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  is_favorited?: boolean;
  created_by_name?: string;
}

export type TemplateCategory = {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  parent_id?: string;
  sort_order: number;
  is_active: boolean;
};

export interface CreateTemplateData {
  title: string;
  description?: string;
  category: string;
  template_data: any;
  is_public?: boolean;
}

export interface UpdateTemplateData extends Partial<CreateTemplateData> {
  id: string;
}

export interface TemplatesFilters {
  search?: string;
  category?: string;
  sort_by?: 'created_at' | 'updated_at' | 'title';
  sort_order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

// Main templates hook
export const useTemplates = (filters: TemplatesFilters = {}) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['templates', filters, user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      let query = supabase
        .from('document_templates')
        .select('*')
        .eq('is_active', true);

      // Apply filters
      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      if (filters.category && filters.category !== 'all') {
        query = query.eq('category', filters.category);
      }

      // Apply sorting
      const sortBy = filters.sort_by || 'updated_at';
      const sortOrder = filters.sort_order || 'desc';
      query = query.order(sortBy, { ascending: sortOrder === 'asc' });

      // Apply pagination
      if (filters.limit) {
        query = query.limit(filters.limit);
      }
      if (filters.offset) {
        query = query.range(filters.offset, filters.offset + (filters.limit || 50) - 1);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching templates:', error);
        throw error;
      }

      return data as DocumentTemplate[];
    },
    enabled: !!user?.id,
  });
};

// Template categories hook
export const useTemplateCategories = () => {
  return useQuery({
    queryKey: ['template-categories'],
    queryFn: async () => {
      // Return static categories for now
      return [
        { id: 'contracts', name: 'Contracts', description: 'Legal and business contracts', sort_order: 1, is_active: true },
        { id: 'reports', name: 'Reports', description: 'Business and financial reports', sort_order: 2, is_active: true },
        { id: 'letters', name: 'Letters', description: 'Business correspondence', sort_order: 3, is_active: true },
        { id: 'forms', name: 'Forms', description: 'Application and intake forms', sort_order: 4, is_active: true },
        { id: 'presentations', name: 'Presentations', description: 'Business presentations', sort_order: 5, is_active: true },
        { id: 'invoices', name: 'Invoices', description: 'Billing and invoice templates', sort_order: 6, is_active: true },
        { id: 'proposals', name: 'Proposals', description: 'Project and business proposals', sort_order: 7, is_active: true },
        { id: 'other', name: 'Other', description: 'Miscellaneous templates', sort_order: 8, is_active: true }
      ] as TemplateCategory[];
    },
  });
};

// Create template hook
export const useCreateTemplate = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateTemplateData) => {
      if (!user?.id) {
        throw new Error('User not found');
      }

      const templateData = {
        title: data.title,
        description: data.description,
        category: data.category,
        template_data: data.template_data,
        workspace_id: user.id, // Using user ID as workspace for now
        created_by: user.id,
        is_active: true
      };

      const { data: template, error } = await supabase
        .from('document_templates')
        .insert(templateData)
        .select()
        .single();

      if (error) throw error;
      return template;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      toast({
        title: "Template created",
        description: "Your template has been created successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error creating template",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

// Update template hook
export const useUpdateTemplate = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: UpdateTemplateData) => {
      const { id, ...updateData } = data;

      const { data: template, error } = await supabase
        .from('document_templates')
        .update({
          ...updateData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return template;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      toast({
        title: "Template updated",
        description: "Your template has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error updating template",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

// Delete template hook
export const useDeleteTemplate = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (templateId: string) => {
      const { error } = await supabase
        .from('document_templates')
        .update({ is_active: false })
        .eq('id', templateId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      toast({
        title: "Template deleted",
        description: "The template has been deleted successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error deleting template",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

// Toggle favorite hook
export const useToggleTemplateFavorite = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (templateId: string) => {
      if (!user?.id) throw new Error('User not found');

      // For now, just track this action
      await supabase
        .from('analytics_events')
        .insert({
          event_type: 'template_favorite_toggle',
          event_data: {
            template_id: templateId,
            user_id: user.id
          }
        });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
};

// Duplicate template hook
export const useDuplicateTemplate = () => {
  const createTemplate = useCreateTemplate();
  
  return useMutation({
    mutationFn: async (template: DocumentTemplate) => {
      return createTemplate.mutateAsync({
        title: `${template.title} (Copy)`,
        description: template.description,
        category: template.category,
        template_data: template.template_data,
      });
    },
  });
};

// Track template usage hook
export const useTrackTemplateUsage = () => {
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ templateId, actionType }: { templateId: string; actionType: string }) => {
      if (!user?.id) return;

      await supabase
        .from('analytics_events')
        .insert({
          event_type: 'template_usage',
          event_data: {
            template_id: templateId,
            action_type: actionType,
            user_id: user.id
          }
        });

      // Update usage count would require adding the field to the database
    },
  });
};

// Template analytics hook - simplified to avoid type issues
export const useTemplateAnalytics = (templateId?: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['template-analytics', templateId, user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      // Simplified query to avoid PostgreSQL JSON syntax type issues
      const { data, error } = await supabase
        .from('analytics_events')
        .select('*')
        .eq('event_type', 'template_usage')
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      if (error) {
        console.error('Analytics query error:', error);
        return [];
      }

      // Filter in memory if templateId is provided
      if (templateId && data) {
        return data.filter((event: any) => 
          event.event_data && event.event_data.template_id === templateId
        );
      }

      return data || [];
    },
    enabled: !!user?.id,
  });
};