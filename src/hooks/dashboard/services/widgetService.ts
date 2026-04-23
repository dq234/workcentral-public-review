
import { supabase } from '@/integrations/supabase/client';
import { Widget, WidgetInsert, WidgetUpdate } from '../types/widgetTypes';

export const widgetService = {
  async fetchUserWidgets(): Promise<Widget[]> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Authentication required');

    const { data, error } = await supabase
      .from('dashboard_widgets')
      .select('*')
      .eq('user_id', user.user.id)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    return (data || []).map(widget => ({
      ...widget,
      configuration: widget.configuration as Record<string, any>,
      position: widget.position as { x: number; y: number; w: number; h: number; }
    })) as Widget[];
  },

  async createWidget(widgetData: WidgetInsert) {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Authentication required');

    const { data, error } = await supabase
      .from('dashboard_widgets')
      .insert({
        title: widgetData.title,
        widget_type: widgetData.widget_type,
        configuration: widgetData.configuration,
        position: widgetData.position,
        is_active: widgetData.is_active ?? true,
        user_id: user.user.id,
        workspace_id: widgetData.workspace_id
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateWidget(updateData: WidgetUpdate) {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Authentication required');

    const { id, ...updateFields } = updateData;
    const { data, error } = await supabase
      .from('dashboard_widgets')
      .update(updateFields)
      .eq('id', id)
      .eq('user_id', user.user.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteWidget(widgetId: string) {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Authentication required');

    const { error } = await supabase
      .from('dashboard_widgets')
      .delete()
      .eq('id', widgetId)
      .eq('user_id', user.user.id);

    if (error) throw error;
  }
};
