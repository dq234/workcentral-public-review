/**
 * useCertificates - Hook for certificates from learn_* tables
 * Uses REAL data only - no mocks
 * Certificate generation is SERVER-SIDE ONLY via edge function
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { learnService, LearnCertificate } from '@/services/learnService';
import { toast } from 'sonner';

/**
 * Get all certificates for the current user
 */
export const useCertificates = () => {
  return useQuery({
    queryKey: ['learn-certificates'],
    queryFn: async (): Promise<LearnCertificate[]> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      return learnService.getMyCertificates();
    },
    staleTime: 60 * 1000, // 1 minute
  });
};

/**
 * Get a specific certificate by ID
 */
export const useCertificateById = (certificateId: string | undefined) => {
  return useQuery({
    queryKey: ['learn-certificate', certificateId],
    queryFn: async (): Promise<LearnCertificate | null> => {
      if (!certificateId) return null;

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('learn_certificates')
        .select('*')
        .eq('id', certificateId)
        .eq('user_id', user.id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }

      return data as LearnCertificate;
    },
    enabled: !!certificateId,
    staleTime: 60 * 1000,
  });
};

/**
 * Verify a certificate by its certificate number (public)
 */
export const useVerifyCertificate = (certificateNumber: string | undefined) => {
  return useQuery({
    queryKey: ['verify-certificate', certificateNumber],
    queryFn: async () => {
      if (!certificateNumber) return null;

      return learnService.getCertificateByNumber(certificateNumber);
    },
    enabled: !!certificateNumber,
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Get certificate for a specific course (if earned)
 */
export const useCertificateByCourse = (courseId: string | undefined) => {
  return useQuery({
    queryKey: ['learn-certificate-course', courseId],
    queryFn: async (): Promise<LearnCertificate | null> => {
      if (!courseId) return null;

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('learn_certificates')
        .select('*')
        .eq('user_id', user.id)
        .eq('course_id', courseId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }

      return data as LearnCertificate;
    },
    enabled: !!courseId,
    staleTime: 60 * 1000,
  });
};

/**
 * Generate certificate - SERVER-SIDE ONLY
 * This calls the learn-generate-certificate edge function
 */
export const useGenerateCertificate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (enrollmentId: string) => {
      return learnService.generateCertificate(enrollmentId);
    },
    onSuccess: (data, enrollmentId) => {
      if (data.success) {
        toast.success('Certificate generated successfully!');
        queryClient.invalidateQueries({ queryKey: ['learn-certificates'] });
        if (data.certificate?.course_id) {
          queryClient.invalidateQueries({ queryKey: ['learn-certificate-course', data.certificate.course_id] });
        }
      }
    },
    onError: (error: Error) => {
      console.error('Certificate generation error:', error);
      toast.error(error.message || 'Failed to generate certificate');
    }
  });
};

/**
 * Download certificate - gets signed URL from edge function
 */
export const useDownloadCertificate = () => {
  return useMutation({
    mutationFn: async (certificateId: string) => {
      return learnService.downloadCertificate(certificateId);
    },
    onSuccess: (data) => {
      // Trigger download
      if (data.downloadUrl) {
        const link = document.createElement('a');
        link.href = data.downloadUrl;
        link.download = data.filename || 'certificate.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Certificate downloaded!');
      }
    },
    onError: (error: Error) => {
      console.error('Certificate download error:', error);
      toast.error(error.message || 'Failed to download certificate');
    }
  });
};

/**
 * Check if user is eligible for certificate (100% progress)
 */
export const useCertificateEligibility = (enrollmentId: string | undefined, progressPercentage: number | undefined) => {
  return {
    isEligible: progressPercentage !== undefined && progressPercentage >= 100,
    progressPercentage: progressPercentage || 0
  };
};
