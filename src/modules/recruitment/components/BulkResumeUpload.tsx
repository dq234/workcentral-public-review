import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { ResumeParser } from '../services/resumeParser';

const BulkResumeUpload: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const resumeParser = new ResumeParser();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
  }, []);

  const {getRootProps, getInputProps, isDragActive} = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    multiple: true
  });

  const handleUpload = async () => {
    if (files.length === 0) {
      toast({
        title: "No files selected",
        description: "Please select one or more resume files to upload.",
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const parsedResumes = await resumeParser.parseBulkResumes(files);

      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        setUploadProgress(i);
      }

      toast({
        title: "Upload Complete",
        description: `Successfully processed ${parsedResumes.length} resumes.`,
      });

      // Handle parsed resume data (e.g., send to server)
      console.log('Parsed Resumes:', parsedResumes);
    } catch (error) {
      console.error('Error during bulk resume upload:', error);
      toast({
        title: "Upload Failed",
        description: "An error occurred during the bulk resume upload. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bulk Resume Upload</CardTitle>
      </CardHeader>
      <CardContent>
        <div {...getRootProps()} className="border-2 border-dashed rounded-md p-6 text-center cursor-pointer">
          <input {...getInputProps()} />
          {
            isDragActive ?
              <p>Drop the files here ...</p> :
              <p>Drag 'n' drop some files here, or click to select files</p>
          }
        </div>

        <div className="mt-4">
          <ul className="list-disc pl-5">
            {files.map(file => (
              <li key={file.name}>{file.name} - {file.size} bytes</li>
            ))}
          </ul>
        </div>

        {isUploading && (
          <Progress value={uploadProgress} className="mt-4" />
        )}

        <Button onClick={handleUpload} disabled={isUploading} className="mt-4">
          {isUploading ? 'Uploading...' : 'Upload Resumes'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default BulkResumeUpload;
