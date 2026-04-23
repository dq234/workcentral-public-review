
import React, { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Paperclip, Upload, X, Loader2, FileText, Image, File } from 'lucide-react';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useSmartDocumentUpload } from '@/hooks/useSmartDocumentUpload';
import { toast } from 'sonner';

interface EnhancedFileUploadProps {
  onFilesUploaded: (files: Array<{url: string; name: string; size: number; type: string; analysis?: any}>) => void;
  disabled?: boolean;
  className?: string;
  sessionId?: string;
}

export const EnhancedFileUpload: React.FC<EnhancedFileUploadProps> = ({
  onFilesUploaded,
  disabled = false,
  className = '',
  sessionId
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<Array<{url: string; name: string; size: number; type: string; analysis?: any}>>([]);
  
  const { uploadFile, isUploading, uploadProgress } = useFileUpload();
  const { analyzeDocument, isAnalyzing } = useSmartDocumentUpload();

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image className="h-4 w-4" />;
    if (type.includes('pdf') || type.includes('document')) return <FileText className="h-4 w-4" />;
    return <File className="h-4 w-4" />;
  };

  const handleFileSelect = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    // Validate file sizes (10MB max per file for chat)
    const oversizedFiles = Array.from(files).filter(file => file.size > 10485760);
    if (oversizedFiles.length > 0) {
      toast.error(`Files too large (max 10MB): ${oversizedFiles.map(f => f.name).join(', ')}`);
      return;
    }

    try {
      const processedFiles = [];
      
      for (const file of Array.from(files)) {
        console.log(`Processing file: ${file.name}`);
        
        // Upload file
        const uploadedFile = await uploadFile(file);
        
        // Analyze document if it's a business document
        let analysis = null;
        if (file.type.includes('pdf') || file.type.includes('document') || file.name.toLowerCase().includes('certificate')) {
          try {
            analysis = await analyzeDocument(file);
            console.log('Document analysis:', analysis);
          } catch (analysisError) {
            console.warn('Document analysis failed:', analysisError);
          }
        }
        
        const processedFile = {
          ...uploadedFile,
          analysis
        };
        
        processedFiles.push(processedFile);
      }
      
      setUploadedFiles(prev => [...prev, ...processedFiles]);
      onFilesUploaded(processedFiles);
      
      toast.success(`${processedFiles.length} file(s) uploaded successfully`);
      
      // Show analysis results
      processedFiles.forEach(file => {
        if (file.analysis && file.analysis.documentType !== 'unknown') {
          toast.info(`Detected: ${file.analysis.documentType.replace('_', ' ')} document`);
        }
      });
      
    } catch (error) {
      console.error('File upload error:', error);
      toast.error('Failed to upload files');
    }
  }, [uploadFile, analyzeDocument, onFilesUploaded]);

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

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
      <input
        type="file"
        multiple
        onChange={handleInputChange}
        disabled={disabled || isUploading}
        className="hidden"
        id="enhanced-file-upload-input"
        accept="image/*,.pdf,.doc,.docx,.txt"
      />
      
      {/* Upload Button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => document.getElementById('enhanced-file-upload-input')?.click()}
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
      {(isUploading || isAnalyzing) && uploadProgress > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border rounded-md p-2 shadow-sm z-10">
          <div className="flex items-center gap-2 text-xs">
            <Upload className="h-3 w-3" />
            <span>{isAnalyzing ? 'Analyzing document...' : 'Uploading...'}</span>
          </div>
          <Progress value={uploadProgress} className="mt-1 h-1" />
        </div>
      )}

      {/* Uploaded Files Preview */}
      {uploadedFiles.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border rounded-md p-2 shadow-sm z-10 max-w-xs">
          <div className="space-y-2">
            {uploadedFiles.map((file, index) => (
              <div key={index} className="flex items-center gap-2 text-xs">
                {getFileIcon(file.type)}
                <span className="flex-1 truncate">{file.name}</span>
                {file.analysis && (
                  <Badge variant="secondary" className="text-xs">
                    {file.analysis.documentType.replace('_', ' ')}
                  </Badge>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0"
                  onClick={() => removeFile(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Drag & Drop Overlay */}
      {isDragOver && (
        <div className="fixed inset-0 bg-blue-500/20 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 shadow-lg border-2 border-dashed border-blue-400">
            <div className="text-center">
              <Upload className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <p className="text-sm font-medium text-gray-900">Drop files here to upload</p>
              <p className="text-xs text-gray-500 mt-1">Images, PDFs, Documents (Max 10MB each)</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedFileUpload;
