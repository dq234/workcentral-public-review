
import { useState, useCallback } from 'react';
import { useWidgetQueries } from './queries/useWidgetQueries';
import { useWidgetMutations } from './mutations/useWidgetMutations';
import { WidgetInsert, WidgetUpdate } from './types/widgetTypes';

export const useSecureWidgetManagement = () => {
  const [loading, setLoading] = useState(false);
  
  const { widgets, isLoadingWidgets, widgetsError } = useWidgetQueries();
  const { createWidgetMutation, updateWidgetMutation, deleteWidgetMutation } = useWidgetMutations();

  const createWidget = useCallback((widgetData: WidgetInsert) => {
    return createWidgetMutation.mutateAsync(widgetData);
  }, [createWidgetMutation]);

  const updateWidget = useCallback((updateData: WidgetUpdate) => {
    return updateWidgetMutation.mutateAsync(updateData);
  }, [updateWidgetMutation]);

  const deleteWidget = useCallback((widgetId: string) => {
    return deleteWidgetMutation.mutateAsync(widgetId);
  }, [deleteWidgetMutation]);

  return {
    widgets,
    isLoadingWidgets,
    widgetsError,
    createWidget,
    updateWidget,
    deleteWidget,
    isCreating: createWidgetMutation.isPending,
    isUpdating: updateWidgetMutation.isPending,
    isDeleting: deleteWidgetMutation.isPending,
  };
};

// Export types for convenience
export type { Widget, WidgetInsert, WidgetUpdate } from './types/widgetTypes';
