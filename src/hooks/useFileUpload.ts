
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface FileUploadResult {
  url: string;
  name: string;
  size: number;
  type: string;
}

export const useFileUpload = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadFile = useCallback(async (file: File): Promise<FileUploadResult> => {
    setIsUploading(true);
    setUploadProgress(0);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('chat-files')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('chat-files')
        .getPublicUrl(filePath);

      setUploadProgress(100);

      return {
        url: publicUrl,
        name: file.name,
        size: file.size,
        type: file.type
      };
    } catch (error) {
      console.error('Upload failed:', error);
      throw error;
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, []);

  const uploadMultipleFiles = useCallback(async (files: FileList): Promise<FileUploadResult[]> => {
    const uploadPromises = Array.from(files).map(file => uploadFile(file));
    return Promise.all(uploadPromises);
  }, [uploadFile]);

  const cancelUpload = useCallback(() => {
    setIsUploading(false);
    setUploadProgress(0);
  }, []);

  return {
    uploadFile,
    uploadMultipleFiles,
    isUploading,
    uploadProgress,
    cancelUpload
  };
};
