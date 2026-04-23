import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface EmailTemplate {
  id: string;
  template_name: string;
  template_category: string;
  template_content: string;
  template_variables: any;
  usage_count: number;
  effectiveness_score: number | null;
  ai_generated: boolean;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmailLog {
  id: string;
  recipient_email: string;
  recipient_name: string;
  email_type: string;
  subject: string;
  status: 'sent' | 'failed' | 'pending';
  sent_at: string;
  candidate_id?: string;
  job_id?: string;
}

export function useRecruitmentEmails() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const fetchTemplates = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('ai_templates')
        .select('*')
        .or(`user_id.eq.${user.id},user_id.is.null`)
        .in('template_category', ['recruitment', 'interview', 'offer', 'rejection', 'follow_up'])
        .order('template_name');

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createTemplate = async (template: Partial<EmailTemplate>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('ai_templates')
        .insert([{
          template_name: template.template_name || 'Untitled Template',
          template_category: template.template_category || 'recruitment',
          template_content: template.template_content || '',
          template_variables: template.template_variables || null,
          user_id: user?.id || null
        }]);

      if (error) throw error;
      
      toast.success('Template created successfully');
      fetchTemplates();
    } catch (error) {
      console.error('Error creating template:', error);
      toast.error('Failed to create template');
    }
  };

  const updateTemplate = async (id: string, updates: Partial<EmailTemplate>) => {
    try {
      const { error } = await supabase
        .from('ai_templates')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Template updated');
      fetchTemplates();
    } catch (error) {
      console.error('Error updating template:', error);
      toast.error('Failed to update template');
    }
  };

  const deleteTemplate = async (id: string) => {
    try {
      const { error } = await supabase
        .from('ai_templates')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Template deleted');
      fetchTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Failed to delete template');
    }
  };

  const sendRecruitmentEmail = async (params: {
    type: 'application_receipt' | 'status_update' | 'interview_schedule';
    candidateEmail: string;
    candidateName: string;
    positionTitle: string;
    companyName?: string;
    status?: string;
    interviewDate?: string;
    interviewTime?: string;
    interviewLocation?: string;
    interviewLink?: string;
    recruiterName?: string;
    recruiterEmail?: string;
    additionalNotes?: string;
  }) => {
    setIsSending(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-recruitment-email', {
        body: params
      });

      if (error) throw error;

      toast.success('Email sent successfully');
      return data;
    } catch (error: any) {
      console.error('Error sending email:', error);
      toast.error(error.message || 'Failed to send email');
      throw error;
    } finally {
      setIsSending(false);
    }
  };

  const sendBulkEmails = async (
    candidates: Array<{ email: string; name: string; candidateId: string }>,
    emailType: string,
    positionTitle: string,
    additionalData?: Record<string, any>
  ) => {
    setIsSending(true);
    const results = { success: 0, failed: 0 };

    try {
      for (const candidate of candidates) {
        try {
          await sendRecruitmentEmail({
            type: emailType as any,
            candidateEmail: candidate.email,
            candidateName: candidate.name,
            positionTitle,
            ...additionalData
          });
          results.success++;
        } catch {
          results.failed++;
        }
      }

      toast.success(`Sent ${results.success} emails, ${results.failed} failed`);
      return results;
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  return {
    templates,
    emailLogs,
    isLoading,
    isSending,
    fetchTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    sendRecruitmentEmail,
    sendBulkEmails
  };
}
