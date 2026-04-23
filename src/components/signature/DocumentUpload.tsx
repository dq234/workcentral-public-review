import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileText, X } from 'lucide-react';
import { useDocumentUpload } from '@/hooks/useDocumentUpload';
import { toast } from 'sonner';

interface DocumentUploadProps {
  workspaceId: string;
  onUploadComplete: (url: string, path: string) => void;
  className?: string;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  workspaceId,
  onUploadComplete,
  className = ''
}) => {
  const { uploadDocument, uploadProgress } = useDocumentUpload();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      const result = await uploadDocument(file, workspaceId);
      if (result) {
        onUploadComplete(result.url, result.path);
        toast.success('Document uploaded successfully');
      }
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error('Failed to upload document');
    }
  }, [uploadDocument, workspaceId, onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024 // 10MB
  });

  return (
    <Card className={`p-6 ${className}`}>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-primary bg-primary/10' : 'border-muted-foreground/25 hover:border-muted-foreground/50'}
        `}
      >
        <input {...getInputProps()} />
        
        {uploadProgress.uploading ? (
          <div className="space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-sm text-muted-foreground">
              Uploading... {uploadProgress.progress}%
            </p>
          </div>
        ) : acceptedFiles.length > 0 ? (
          <div className="space-y-4">
            <FileText className="h-12 w-12 mx-auto text-primary" />
            <div>
              <p className="font-medium">{acceptedFiles[0].name}</p>
              <p className="text-sm text-muted-foreground">
                {(acceptedFiles[0].size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                window.location.reload(); // Simple way to clear the files
              }}
            >
              <X className="h-4 w-4 mr-2" />
              Remove
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
            <div>
              <p className="text-lg font-medium">
                {isDragActive ? 'Drop the file here' : 'Upload a document'}
              </p>
              <p className="text-sm text-muted-foreground">
                Drag and drop a PDF, DOC, or DOCX file here, or click to select
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Maximum file size: 10MB
              </p>
            </div>
            {!isDragActive && (
              <Button variant="outline">
                Choose File
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};