import React, { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle, AlertTriangle, Users, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useBulkJobProgress } from '@/hooks/useBulkJobProgress';

interface ProcessingResult {
  email: string;
  name: string;
  status: 'invited' | 'failed';
  error?: string;
}

const StaffBulkInvitationWizard: React.FC = () => {
  const { user } = useAuth();
  const [step, setStep] = useState<'upload' | 'processing' | 'results'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<ProcessingResult[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  
  const { job: currentJob, progress: jobProgress, isComplete, isProcessing: jobIsProcessing } = useBulkJobProgress(jobId);
  
  // Auto-move to results when job is complete
  useEffect(() => {
    if (isComplete && currentJob && step === 'processing') {
      const resultSummary = currentJob.result_summary as any;
      if (resultSummary?.processedRecords) {
        setResults(resultSummary.processedRecords);
      }
      setStep('results');
      setIsProcessing(false);
      
      if (currentJob.status === 'completed') {
        toast.success(`✅ Bulk invitations completed! ${currentJob.successful_records} successful, ${currentJob.failed_records} failed`);
      } else {
        toast.error(`❌ Bulk processing failed. ${currentJob.successful_records} successful, ${currentJob.failed_records} failed`);
      }
    }
  }, [isComplete, currentJob, step]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setFile(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    multiple: false
  });

  const handleStartInvitations = async () => {
    if (!file || !user?.id) {
      toast.error('Please select a file and ensure you are logged in');
      return;
    }

    setIsProcessing(true);
    setStep('processing');
    setProgress(10);

    try {
      // Get user's workspace
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.id)
        .single();

      if (!profile?.workspace_id) {
        throw new Error('No workspace found');
      }

      setProgress(30);

      // Read file content
      const fileContent = await readFileAsText(file);
      
      // Create automatic field mapping for staff data
      const headers = fileContent.split('\n')[0].split(',').map(h => h.trim().toLowerCase());
      const fieldMapping = createAutoFieldMapping(headers);

      setProgress(50);

      // Parse CSV into individual records
      const lines = fileContent.split('\n').filter(line => line.trim()).slice(1); // Skip header
      const csvHeaders = fileContent.split('\n')[0].split(',').map(h => h.trim().replace(/['"]/g, ''));
      
      const records = lines.map((line, index) => {
        const values = line.split(',').map(v => v.trim().replace(/['"]/g, ''));
        const recordData: Record<string, string> = {};
        
        csvHeaders.forEach((header, i) => {
          recordData[header] = values[i] || '';
        });
        
        return {
          row_number: index + 2,
          record_data: recordData
        };
      });

      // Create job record
      const { data: job, error: jobError } = await supabase
        .from('bulk_import_jobs')
        .insert({
          import_type: 'staff',
          file_name: file.name,
          file_size: file.size,
          total_records: records.length,
          field_mapping: fieldMapping,
          status: 'pending',
          user_id: user.id,
          workspace_id: profile.workspace_id
        })
        .select()
        .single();

      if (jobError) throw jobError;
      setJobId(job.id);

      setProgress(60);

      // Create individual records
      const recordsToInsert = records.map(record => ({
        job_id: job.id,
        row_number: record.row_number,
        record_data: record.record_data,
        status: 'pending'
      }));

      const { error: recordsError } = await supabase
        .from('bulk_import_records')
        .insert(recordsToInsert);

      if (recordsError) throw recordsError;

      setProgress(80);

      // Process the staff invitations
      const { data: processResult, error: processError } = await supabase.functions.invoke('bulk-staff-processor', {
        body: {
          action: 'process',
          jobId: job.id
        }
      });

      if (processError) throw processError;

      setProgress(100);
      setResults(processResult.processedRecords || []);
      setStep('results');
      
      toast.success(`✅ Bulk invitations sent! ${processResult.successful} successful, ${processResult.failed} failed`);

    } catch (error: any) {
      console.error('Bulk invitation error:', error);
      toast.error(`Failed to process invitations: ${error.message}`);
      setStep('upload');
    } finally {
      setIsProcessing(false);
    }
  };

  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const createAutoFieldMapping = (headers: string[]) => {
    const mapping: Record<string, string> = {};
    
    headers.forEach(header => {
      const cleanHeader = header.replace(/['"]/g, '').trim().toLowerCase();
      
      if (cleanHeader.includes('email')) mapping[header] = 'email';
      else if (cleanHeader.includes('first') && cleanHeader.includes('name')) mapping[header] = 'first_name';
      else if (cleanHeader.includes('last') && cleanHeader.includes('name')) mapping[header] = 'last_name';
      else if (cleanHeader.includes('position') || cleanHeader.includes('title')) mapping[header] = 'position';
      else if (cleanHeader.includes('department') || cleanHeader.includes('dept')) mapping[header] = 'department';
      else if (cleanHeader.includes('role') && !cleanHeader.includes('team')) mapping[header] = 'role';
      else if (cleanHeader.includes('team')) mapping[header] = 'team_role';
      else if (cleanHeader.includes('start') && cleanHeader.includes('date')) mapping[header] = 'start_date';
      else if (cleanHeader.includes('salary')) mapping[header] = 'salary';
      else if (cleanHeader.includes('phone')) mapping[header] = 'phone';
    });
    
    return mapping;
  };

  const renderUploadStep = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <h4 className="font-medium text-blue-900 mb-2">📋 Staff Onboarding Process</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Upload your staff CSV/Excel file with employee details</li>
          <li>• System automatically maps fields and validates data</li>
          <li>• Personalized WorkCentral invitations sent to each staff member</li>
          <li>• Staff receive secure signup links to complete onboarding</li>
          <li>• Real-time tracking of invitation status and completion</li>
        </ul>
      </div>

      <div className="bg-muted/50 p-4 rounded-lg border">
        <h4 className="font-medium mb-2">Required CSV Columns</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-medium text-green-700">Required:</p>
            <ul className="text-muted-foreground">
              <li>• email</li>
              <li>• first_name</li>
              <li>• last_name</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-blue-700">Optional:</p>
            <ul className="text-muted-foreground">
              <li>• position, department</li>
              <li>• role, team_role</li>
              <li>• start_date, salary, phone</li>
            </ul>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => {
            const link = document.createElement('a');
            link.href = '/samples/staff-import-sample.csv';
            link.download = 'staff-import-sample.csv';
            link.click();
          }}
        >
          <FileText className="h-4 w-4 mr-2" />
          Download Sample CSV
        </Button>
      </div>

      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        {isDragActive ? (
          <p>Drop the staff file here...</p>
        ) : (
          <div>
            <p className="text-lg font-medium">Drag & drop your staff file here</p>
            <p className="text-muted-foreground">or click to select a CSV/Excel file</p>
          </div>
        )}
      </div>

      {file && (
        <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
          <FileText className="h-5 w-5" />
          <span className="font-medium">{file.name}</span>
          <span className="text-muted-foreground">({(file.size / 1024).toFixed(1)} KB)</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFile(null)}
            className="ml-auto"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      <div className="flex justify-end">
        <Button 
          onClick={handleStartInvitations} 
          disabled={!file || isProcessing}
          className="min-w-[200px]"
        >
          {isProcessing ? 'Starting...' : 'Send Staff Invitations'}
        </Button>
      </div>
    </div>
  );

  const renderProcessingStep = () => (
    <div className="space-y-6 text-center">
      <div className="space-y-4">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent mx-auto"></div>
        <h3 className="text-xl font-semibold">Processing Staff Invitations</h3>
        <p className="text-muted-foreground">Sending personalized WorkCentral invitations to your staff...</p>
      </div>
      
      <div className="space-y-2">
        <Progress value={jobIsProcessing ? jobProgress : progress} className="w-full h-3" />
        <p className="text-sm text-muted-foreground">
          {jobIsProcessing ? `${jobProgress}% Complete (${currentJob?.processed_records || 0}/${currentJob?.total_records || 0} processed)` : `${progress}% Complete`}
        </p>
        {currentJob && (
          <div className="text-xs text-muted-foreground">
            Status: {currentJob.status} | Success: {currentJob.successful_records} | Failed: {currentJob.failed_records}
          </div>
        )}
      </div>

      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <h4 className="font-medium text-blue-900 mb-2">What's happening:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Reading and validating staff data</li>
          <li>• Creating WorkCentral user accounts</li>
          <li>• Sending personalized invitation emails</li>
          <li>• Setting up access permissions and roles</li>
        </ul>
      </div>
    </div>
  );

  const renderResultsStep = () => {
    const successful = results.filter(r => r.status === 'invited').length;
    const failed = results.filter(r => r.status === 'failed').length;

    return (
      <div className="space-y-6">
        <div className="text-center">
          <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold">Staff Invitations Complete!</h3>
          <p className="text-muted-foreground">
            {successful} invitations sent successfully, {failed} failed
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <h4 className="font-medium text-green-900">Successful Invitations</h4>
            </div>
            <p className="text-2xl font-bold text-green-700">{successful}</p>
          </div>
          
          {failed > 0 && (
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <h4 className="font-medium text-red-900">Failed Invitations</h4>
              </div>
              <p className="text-2xl font-bold text-red-700">{failed}</p>
            </div>
          )}
        </div>

        {results.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-medium">Invitation Results:</h4>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {results.map((result, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{result.name}</p>
                    <p className="text-sm text-muted-foreground">{result.email}</p>
                  </div>
                  <Badge variant={result.status === 'invited' ? 'default' : 'destructive'}>
                    {result.status === 'invited' ? (
                      <>
                        <Mail className="h-3 w-3 mr-1" />
                        Invited
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        Failed
                      </>
                    )}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-center">
          <Button onClick={() => {
            setStep('upload');
            setFile(null);
            setResults([]);
            setProgress(0);
          }}>
            Process Another File
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Users className="h-5 w-5 mr-2" />
          Staff Bulk Invitation Wizard
        </CardTitle>
        <CardDescription>
          Upload your staff file and automatically send WorkCentral invitations to all team members
        </CardDescription>
      </CardHeader>
      <CardContent>
        {step === 'upload' && renderUploadStep()}
        {step === 'processing' && renderProcessingStep()}
        {step === 'results' && renderResultsStep()}
      </CardContent>
    </Card>
  );
};

export default StaffBulkInvitationWizard;