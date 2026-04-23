import React, { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Paperclip, Upload, X, Loader2 } from 'lucide-react';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useChatAnalytics } from '@/hooks/useChatAnalytics';
import { toast } from 'sonner';

interface FileUploadProps {
  onFilesUploaded: (files: Array<{url: string; name: string; size: number; type: string}>) => void;
  disabled?: boolean;
  multiple?: boolean;
  className?: string;
  sessionId?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFilesUploaded,
  disabled = false,
  multiple = true,
  className = '',
  sessionId
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const { uploadMultipleFiles, isUploading, uploadProgress } = useFileUpload();
  const { trackFileUpload } = useChatAnalytics();

  const handleFileSelect = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    // Validate file sizes (50MB max per file)
    const oversizedFiles = Array.from(files).filter(file => file.size > 52428800);
    if (oversizedFiles.length > 0) {
      toast.error(`Files too large: ${oversizedFiles.map(f => f.name).join(', ')}`);
      return;
    }

    try {
      const uploadedFiles = await uploadMultipleFiles(files);
      if (uploadedFiles.length > 0) {
        onFilesUploaded(uploadedFiles);
        toast.success(`${uploadedFiles.length} file(s) uploaded successfully`);
        
        // Track file uploads
        if (sessionId) {
          for (const file of uploadedFiles) {
            await trackFileUpload(sessionId, file.type, file.size);
          }
        }
      }
    } catch (error) {
      console.error('File upload error:', error);
      toast.error('Failed to upload files');
    }
  }, [uploadMultipleFiles, onFilesUploaded, sessionId, trackFileUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (disabled || isUploading) return;
    
    handleFileSelect(e.dataTransfer.files);
  }, [disabled, isUploading, handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled && !isUploading) {
      setIsDragOver(true);
    }
  }, [disabled, isUploading]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
    e.target.value = '';
  }, [handleFileSelect]);

  return (
    <div className={`relative ${className}`}>
      {/* File Input */}
      <Input
        type="file"
        multiple={multiple}
        onChange={handleInputChange}
        disabled={disabled || isUploading}
        className="hidden"
        id="file-upload-input"
        accept="image/*,.pdf,.doc,.docx,.txt"
      />
      
      {/* Upload Button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => document.getElementById('file-upload-input')?.click()}
        disabled={disabled || isUploading}
        className={`transition-all duration-200 ${
          isDragOver ? 'border-blue-400 bg-blue-50' : ''
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {isUploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Paperclip className="h-4 w-4" />
        )}
      </Button>

      {/* Upload Progress */}
      {isUploading && uploadProgress > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border rounded-md p-2 shadow-sm z-10">
          <div className="flex items-center gap-2 text-xs">
            <Upload className="h-3 w-3" />
            <span>Uploading...</span>
          </div>
          <Progress value={uploadProgress} className="mt-1 h-1" />
        </div>
      )}

      {/* Drag & Drop Overlay */}
      {isDragOver && (
        <div className="fixed inset-0 bg-blue-500/20 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 shadow-lg border-2 border-dashed border-blue-400">
            <div className="text-center">
              <Upload className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <p className="text-sm font-medium text-gray-900">Drop files here to upload</p>
              <p className="text-xs text-gray-500 mt-1">Images, PDFs, Documents (Max 50MB each)</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
