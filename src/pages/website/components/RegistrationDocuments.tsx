
import React from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Upload, CheckCircle } from 'lucide-react';

export const DocumentUploadBox: React.FC<{
  title: string;
  description: string;
  documentType: string;
  onFileChange: (file: File | null) => void;
  isUploaded: boolean;
}> = ({ title, description, documentType, onFileChange, isUploaded }) => {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onFileChange(file);
  };

  return (
    <div className="border rounded-lg p-4 hover:border-primary/50 transition-colors">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-start space-x-3">
          <div className="mt-1">
            {isUploaded ? (
              <CheckCircle className="h-5 w-5 text-green-500" />
            ) : (
              <FileText className="h-5 w-5 text-gray-400" />
            )}
          </div>
          <div>
            <h4 className="font-medium text-gray-900">{title}</h4>
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          </div>
        </div>
        {isUploaded && (
          <Badge className="bg-green-100 text-green-700 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Uploaded
          </Badge>
        )}
      </div>
      
      <Input
        ref={inputRef}
        type="file"
        id={`upload-${documentType}`}
        onChange={handleFileChange}
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
      />
      
      <Button
        variant={isUploaded ? "outline" : "default"}
        className="w-full mt-2"
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="h-4 w-4 mr-2" />
        {isUploaded ? "Replace Document" : "Upload Document"}
      </Button>
      
      <p className="text-xs text-muted-foreground mt-2 text-center">
        Accepted formats: PDF, JPG, PNG, DOC, DOCX (Max 10MB)
      </p>
    </div>
  );
};
