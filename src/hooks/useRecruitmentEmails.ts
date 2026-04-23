import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface EmailData {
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
}

export const useRecruitmentEmails = () => {
  const [isLoading, setIsLoading] = useState(false);

  const sendEmail = async (emailData: EmailData) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-recruitment-email', {
        body: emailData
      });

      if (error) throw error;

      toast.success('Email sent successfully', {
        description: `${emailData.type.replace('_', ' ')} email sent to ${emailData.candidateName}`
      });

      return { success: true, data };
    } catch (error: any) {
      console.error('Error sending recruitment email:', error);
      toast.error('Failed to send email', {
        description: error.message || 'An unknown error occurred'
      });
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const sendApplicationReceipt = async (applicationData: {
    candidateEmail: string;
    candidateName: string;
    positionTitle: string;
    companyName?: string;
  }) => {
    return sendEmail({
      type: 'application_receipt',
      ...applicationData,
    });
  };

  const sendStatusUpdate = async (statusData: {
    candidateEmail: string;
    candidateName: string;
    positionTitle: string;
    status: string;
    companyName?: string;
    additionalNotes?: string;
  }) => {
    return sendEmail({
      type: 'status_update',
      ...statusData,
    });
  };

  const sendInterviewSchedule = async (interviewData: {
    candidateEmail: string;
    candidateName: string;
    positionTitle: string;
    interviewDate: string;
    interviewTime: string;
    interviewLocation?: string;
    interviewLink?: string;
    recruiterName?: string;
    recruiterEmail?: string;
    companyName?: string;
  }) => {
    return sendEmail({
      type: 'interview_schedule',
      ...interviewData,
    });
  };

  return {
    sendEmail,
    sendApplicationReceipt,
    sendStatusUpdate,
    sendInterviewSchedule,
    isLoading,
  };
};