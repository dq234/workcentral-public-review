import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Json } from '@/integrations/supabase/types';

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body_html: string;
  body_text?: string;
  category: string;
  description?: string;
  variables?: Record<string, any>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface TemplateRenderOptions {
  variables?: Record<string, any>;
  preview?: boolean;
}

export const useEmailTemplates = () => {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('email_templates')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTemplates((data || []).map(template => ({
        ...template,
        variables: template.variables as Record<string, any> || {}
      })));
    } catch (error: any) {
      console.error('Error fetching templates:', error);
      toast.error('Failed to fetch email templates');
    } finally {
      setLoading(false);
    }
  };

  const getTemplateByCategory = (category: string): EmailTemplate | null => {
    return templates.find(template => template.category === category) || null;
  };

  const renderTemplate = (template: EmailTemplate, options: TemplateRenderOptions = {}): { subject: string; body_html: string; body_text?: string } => {
    const variables = { ...template.variables, ...options.variables };
    
    // Replace variables in subject
    let subject = template.subject;
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      subject = subject.replace(regex, String(value));
    });

    // Replace variables in HTML body
    let body_html = template.body_html;
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      body_html = body_html.replace(regex, String(value));
    });

    // Replace variables in text body if exists
    let body_text = template.body_text;
    if (body_text) {
      Object.entries(variables).forEach(([key, value]) => {
        const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
        body_text = body_text!.replace(regex, String(value));
      });
    }

    return { subject, body_html, body_text };
  };

  const createTemplate = async (templateData: Omit<EmailTemplate, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('email_templates')
        .insert([{
          ...templateData,
          user_id: userData.user.id
        }])
        .select()
        .single();

      if (error) throw error;

      toast.success('Template created successfully');
      fetchTemplates();
      return data;
    } catch (error: any) {
      console.error('Error creating template:', error);
      toast.error('Failed to create template');
      throw error;
    }
  };

  const updateTemplate = async (id: string, templateData: Partial<EmailTemplate>) => {
    try {
      const { data, error } = await supabase
        .from('email_templates')
        .update(templateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      toast.success('Template updated successfully');
      fetchTemplates();
      return data;
    } catch (error: any) {
      console.error('Error updating template:', error);
      toast.error('Failed to update template');
      throw error;
    }
  };

  const deleteTemplate = async (id: string) => {
    try {
      const { error } = await supabase
        .from('email_templates')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Template deleted successfully');
      fetchTemplates();
    } catch (error: any) {
      console.error('Error deleting template:', error);
      toast.error('Failed to delete template');
      throw error;
    }
  };

  return {
    templates,
    loading,
    getTemplateByCategory,
    renderTemplate,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    refetch: fetchTemplates
  };
};