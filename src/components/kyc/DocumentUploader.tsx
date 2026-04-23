import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, FileText, Image, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { DocumentRequirement, KYCDocument } from '@/types/kyc';

interface DocumentUploaderProps {
  requirement: DocumentRequirement;
  existingDocument?: KYCDocument;
  onUpload: (file: File, documentNumber?: string) => Promise<void>;
  onDelete?: () => Promise<void>;
  disabled?: boolean;
}

export const DocumentUploader: React.FC<DocumentUploaderProps> = ({
  requirement,
  existingDocument,
  onUpload,
  onDelete,
  disabled = false
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [documentNumber, setDocumentNumber] = useState(existingDocument?.document_number || '');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const maxSizeBytes = requirement.maxSizeMB * 1024 * 1024;

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setError(null);
    
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors[0]?.code === 'file-too-large') {
        setError(`File is too large. Maximum size is ${requirement.maxSizeMB}MB`);
      } else if (rejection.errors[0]?.code === 'file-invalid-type') {
        setError('Invalid file type. Please upload a supported format.');
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, [requirement.maxSizeMB]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: requirement.acceptedFormats.reduce((acc, format) => {
      acc[format] = [];
      return acc;
    }, {} as Record<string, string[]>),
    maxSize: maxSizeBytes,
    multiple: false,
    disabled: disabled || uploading
  });

  const handleUpload = async () => {
    if (!file) return;
    
    if (requirement.requiresNumber && !documentNumber.trim()) {
      setError(`Please enter the ${requirement.numberLabel}`);
      return;
    }

    setUploading(true);
    setError(null);
    
    try {
      await onUpload(file, documentNumber.trim() || undefined);
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (onDelete) {
      await onDelete();
    }
    setFile(null);
    setDocumentNumber('');
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (mimeType?: string) => {
    if (mimeType?.startsWith('image/')) return Image;
    return FileText;
  };

  // Show existing uploaded document
  if (existingDocument && !file) {
    const FileIcon = getFileIcon(existingDocument.mime_type);
    const statusColor = {
      pending: 'text-yellow-600',
      verified: 'text-green-600',
      rejected: 'text-red-600'
    }[existingDocument.status];

    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium">{requirement.label}</Label>
        <div className="border border-border rounded-lg p-4 bg-muted/30">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-background rounded-lg">
                <FileIcon className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm truncate">{existingDocument.file_name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{formatFileSize(existingDocument.file_size_bytes || 0)}</span>
                  {existingDocument.document_number && (
                    <>
                      <span>•</span>
                      <span>{existingDocument.document_number}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn("flex items-center gap-1 text-xs font-medium", statusColor)}>
                {existingDocument.status === 'verified' && <CheckCircle className="h-3.5 w-3.5" />}
                {existingDocument.status === 'rejected' && <AlertCircle className="h-3.5 w-3.5" />}
                {existingDocument.status.charAt(0).toUpperCase() + existingDocument.status.slice(1)}
              </span>
              {existingDocument.status === 'pending' && onDelete && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handleRemove}
                  disabled={disabled}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
          {existingDocument.status === 'rejected' && existingDocument.rejection_reason && (
            <div className="mt-3 p-2 bg-destructive/10 rounded text-xs text-destructive">
              <strong>Reason:</strong> {existingDocument.rejection_reason}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <Label className="text-sm font-medium">
          {requirement.label}
          {requirement.required && <span className="text-destructive ml-1">*</span>}
        </Label>
        <p className="text-xs text-muted-foreground mt-0.5">{requirement.description}</p>
      </div>

      {requirement.requiresNumber && (
        <div className="space-y-1.5">
          <Label htmlFor={`${requirement.id}-number`} className="text-xs">
            {requirement.numberLabel}
            <span className="text-destructive ml-1">*</span>
          </Label>
          <Input
            id={`${requirement.id}-number`}
            placeholder={requirement.numberPlaceholder}
            value={documentNumber}
            onChange={(e) => setDocumentNumber(e.target.value)}
            disabled={disabled || uploading}
            className="h-9"
          />
        </div>
      )}

      {!file ? (
        <div
          {...getRootProps()}
          className={cn(
            "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
            isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
            (disabled || uploading) && "opacity-50 cursor-not-allowed"
          )}
        >
          <input {...getInputProps()} />
          <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            {isDragActive ? 'Drop the file here' : 'Drag & drop or click to upload'}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Max {requirement.maxSizeMB}MB • {requirement.acceptedFormats.map(f => f.split('/')[1].toUpperCase()).join(', ')}
          </p>
        </div>
      ) : (
        <div className="border border-border rounded-lg p-4 bg-muted/30">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 bg-background rounded-lg">
                {file.type.startsWith('image/') ? (
                  <Image className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <FileText className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setFile(null)}
                disabled={uploading}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <Button
            onClick={handleUpload}
            disabled={uploading}
            className="w-full mt-3"
            size="sm"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              'Upload Document'
            )}
          </Button>
        </div>
      )}

      {error && (
        <p className="text-xs text-destructive flex items-center gap-1">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
    </div>
  );
};
