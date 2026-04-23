import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface UploadProgress {
  progress: number;
  uploading: boolean;
}

export const useDocumentUpload = () => {
  const [uploadProgress, setUploadProgress] = useState<UploadProgress>({
    progress: 0,
    uploading: false
  });

  const uploadDocument = async (
    file: File,
    workspaceId: string,
    options: {
      onProgress?: (progress: number) => void;
      folder?: string;
    } = {}
  ): Promise<{ path: string; url: string } | null> => {
    try {
      setUploadProgress({ progress: 0, uploading: true });
      
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please upload only PDF, JPEG, or PNG files');
        return null;
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        toast.error('File size must be less than 10MB');
        return null;
      }

      // Generate unique file path
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const folder = options.folder || 'documents';
      const filePath = `${workspaceId}/${folder}/${fileName}`;

      // Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from('signature-documents')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Upload error:', error);
        toast.error('Failed to upload document');
        return null;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('signature-documents')
        .getPublicUrl(filePath);

      setUploadProgress({ progress: 100, uploading: false });
      toast.success('Document uploaded successfully');

      return {
        path: filePath,
        url: urlData.publicUrl
      };

    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload document');
      return null;
    } finally {
      setUploadProgress({ progress: 0, uploading: false });
    }
  };

  const deleteDocument = async (filePath: string): Promise<boolean> => {
    try {
      const { error } = await supabase.storage
        .from('signature-documents')
        .remove([filePath]);

      if (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete document');
        return false;
      }

      toast.success('Document deleted successfully');
      return true;
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete document');
      return false;
    }
  };

  const getDocumentUrl = (filePath: string): string => {
    const { data } = supabase.storage
      .from('signature-documents')
      .getPublicUrl(filePath);
    
    return data.publicUrl;
  };

  return {
    uploadDocument,
    deleteDocument,
    getDocumentUrl,
    uploadProgress
  };
};