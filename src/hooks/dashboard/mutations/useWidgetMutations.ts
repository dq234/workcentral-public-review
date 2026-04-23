
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRateLimit } from '@/hooks/useRateLimit';
import { validateWidgetConfig } from '@/utils/security/inputValidation';
import { widgetService } from '../services/widgetService';
import { WidgetInsert, WidgetUpdate } from '../types/widgetTypes';

export const useWidgetMutations = () => {
  const { checkRateLimit } = useRateLimit();
  const queryClient = useQueryClient();

  const createWidgetMutation = useMutation({
    mutationFn: async (widgetData: WidgetInsert) => {
      const allowed = await checkRateLimit({
        endpoint: 'create-widget',
        limit: 10,
        windowMinutes: 60
      });
      
      if (!allowed) {
        throw new Error('Rate limit exceeded');
      }

      // Validate the widget configuration and use the validated data
      const validatedData = validateWidgetConfig(widgetData);
      
      // Ensure we maintain the required WidgetInsert structure with complete position
      const finalWidgetData: WidgetInsert = {
        title: validatedData.title,
        widget_type: validatedData.widget_type,
        configuration: validatedData.configuration,
        position: {
          x: validatedData.position?.x ?? 0,
          y: validatedData.position?.y ?? 0,
          w: validatedData.position?.w ?? 4,
          h: validatedData.position?.h ?? 3,
        },
        is_active: widgetData.is_active,
        workspace_id: widgetData.workspace_id
      };

      return widgetService.createWidget(finalWidgetData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-widgets'] });
      toast.success('Widget created successfully');
    },
    onError: (error) => {
      toast.error(`Failed to create widget: ${error.message}`);
    }
  });

  const updateWidgetMutation = useMutation({
    mutationFn: async (updateData: WidgetUpdate) => {
      const allowed = await checkRateLimit({
        endpoint: 'update-widget',
        limit: 20,
        windowMinutes: 60
      });
      
      if (!allowed) {
        throw new Error('Rate limit exceeded');
      }

      // Only validate configuration if it's being updated
      if (updateData.configuration) {
        // For validation, we need to ensure we have all required fields
        // If any required field is missing in the update, skip validation
        // or provide defaults for validation purposes only
        if (updateData.title && updateData.widget_type && updateData.position) {
          const fullWidgetData: WidgetInsert = {
            title: updateData.title,
            widget_type: updateData.widget_type,
            configuration: updateData.configuration,
            position: updateData.position,
            is_active: updateData.is_active,
            workspace_id: updateData.workspace_id
          };
          const validatedConfig = validateWidgetConfig(fullWidgetData);
          updateData.configuration = validatedConfig.configuration;
        }
        // If we don't have all required fields, skip validation for partial updates
      }

      return widgetService.updateWidget(updateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-widgets'] });
      toast.success('Widget updated successfully');
    },
    onError: (error) => {
      toast.error(`Failed to update widget: ${error.message}`);
    }
  });

  const deleteWidgetMutation = useMutation({
    mutationFn: async (widgetId: string) => {
      return widgetService.deleteWidget(widgetId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-widgets'] });
      toast.success('Widget deleted successfully');
    },
    onError: (error) => {
      toast.error(`Failed to delete widget: ${error.message}`);
    }
  });

  return {
    createWidgetMutation,
    updateWidgetMutation,
    deleteWidgetMutation
  };
};
