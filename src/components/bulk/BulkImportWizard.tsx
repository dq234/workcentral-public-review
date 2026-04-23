import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface BulkImportWizardProps {
  onClose?: () => void;
}

interface ImportJob {
  id: string;
  import_type: string;
  file_name: string;
  status: string;
  total_records: number;
  processed_records: number;
  successful_records: number;
  failed_records: number;
  created_at: string;
  validation_errors?: any[];
}

const BulkImportWizard: React.FC<BulkImportWizardProps> = ({ onClose }) => {
  const { user } = useAuth();
  const [step, setStep] = useState<'select' | 'upload' | 'mapping' | 'preview' | 'processing'>('select');
  const [importType, setImportType] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  const [csvData, setCsvData] = useState<string>('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [preview, setPreview] = useState<any[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [validationErrors, setValidationErrors] = useState<any[]>([]);
  const [currentJob, setCurrentJob] = useState<ImportJob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const importTypes = [
    { value: 'staff', label: 'Staff Members', description: 'Import employee records with roles and permissions' },
    { value: 'leads', label: 'Leads', description: 'Import potential customers and prospects' },
    { value: 'customers', label: 'Customers', description: 'Import existing customer database' }
  ];

  const getFieldOptions = (type: string) => {
    switch (type) {
      case 'staff':
        return [
          { value: 'email', label: 'Email *', required: true },
          { value: 'first_name', label: 'First Name *', required: true },
          { value: 'last_name', label: 'Last Name *', required: true },
          { value: 'role', label: 'Role', required: false },
          { value: 'team_role', label: 'Team Role', required: false },
          { value: 'department', label: 'Department', required: false },
          { value: 'position', label: 'Position', required: false },
          { value: 'employee_id', label: 'Employee ID', required: false },
          { value: 'start_date', label: 'Start Date', required: false }
        ];
      case 'leads':
        return [
          { value: 'email', label: 'Email *', required: true },
          { value: 'name', label: 'Name *', required: true },
          { value: 'company', label: 'Company', required: false },
          { value: 'phone', label: 'Phone', required: false },
          { value: 'source', label: 'Source', required: false },
          { value: 'status', label: 'Status', required: false },
          { value: 'priority', label: 'Priority', required: false }
        ];
      case 'customers':
        return [
          { value: 'name', label: 'Name *', required: true },
          { value: 'email', label: 'Email *', required: true },
          { value: 'phone', label: 'Phone', required: false },
          { value: 'company', label: 'Company', required: false },
          { value: 'address', label: 'Address', required: false },
          { value: 'status', label: 'Status', required: false }
        ];
      default:
        return [];
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setCsvData(text);
        
        // Parse headers
        const lines = text.split('\n').filter(line => line.trim());
        const headerLine = lines[0];
        const parsedHeaders = headerLine.split(',').map(h => h.trim());
        setHeaders(parsedHeaders);
        
        // Initialize field mapping
        const initialMapping: Record<string, string> = {};
        const fieldOptions = getFieldOptions(importType);
        parsedHeaders.forEach(header => {
          const matchingField = fieldOptions.find(field => 
            field.label.toLowerCase().includes(header.toLowerCase()) ||
            header.toLowerCase().includes(field.value.toLowerCase())
          );
          if (matchingField) {
            initialMapping[header] = matchingField.value;
          }
        });
        setFieldMapping(initialMapping);
        
        setStep('mapping');
      };
      reader.readAsText(file);
    }
  }, [importType]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv']
    },
    multiple: false
  });

  const handlePreview = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('bulk-import-processor', {
        body: {
          action: 'preview',
          data: {
            csvData,
            importType,
            fieldMapping
          }
        }
      });

      if (error) throw error;

      setPreview(data.preview);
      setValidationErrors(data.validationErrors || []);
      setStep('preview');
    } catch (error) {
      console.error('Preview error:', error);
      toast.error('Failed to preview data');
    }
  };

  const handleStartImport = async () => {
    try {
      setIsProcessing(true);
      
      if (!user?.id) {
        throw new Error('User not authenticated');
      }

      // Get user's workspace
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.id)
        .single();

      if (!profile?.workspace_id) {
        throw new Error('No workspace found');
      }
      
      // Create job record
      const { data: job, error: jobError } = await supabase
        .from('bulk_import_jobs')
        .insert({
          import_type: importType,
          file_name: file?.name || 'unknown.csv',
          file_size: file?.size || 0,
          total_records: preview.length,
          field_mapping: fieldMapping,
          status: 'pending',
          user_id: user.id,
          workspace_id: profile.workspace_id
        })
        .select()
        .single();

      if (jobError) throw jobError;

      // Create individual records
      const lines = csvData.split('\n').filter(line => line.trim()).slice(1);
      const records = lines.map((line, index) => {
        const values = line.split(',').map(v => v.trim());
        const recordData = Object.fromEntries(
          headers.map((header, i) => [header, values[i]])
        );
        
        return {
          job_id: job.id,
          row_number: index + 2,
          record_data: recordData,
          status: 'pending'
        };
      });

      const { error: recordsError } = await supabase
        .from('bulk_import_records')
        .insert(records);

      if (recordsError) throw recordsError;

      setCurrentJob({
        id: job.id,
        import_type: job.import_type,
        file_name: job.file_name,
        status: job.status,
        total_records: job.total_records,
        processed_records: job.processed_records,
        successful_records: job.successful_records,
        failed_records: job.failed_records,
        created_at: job.created_at
      });
      setStep('processing');

      // Start processing
      await supabase.functions.invoke('bulk-import-processor', {
        body: {
          action: 'process',
          jobId: job.id
        }
      });

      toast.success('Import started successfully');
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Failed to start import');
      setIsProcessing(false);
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 'select':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="import-type">Import Type</Label>
              <Select value={importType} onValueChange={setImportType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select what you want to import" />
                </SelectTrigger>
                <SelectContent>
                  {importTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      <div>
                        <div className="font-medium">{type.label}</div>
                        <div className="text-sm text-muted-foreground">{type.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex justify-end">
              <Button 
                onClick={() => setStep('upload')} 
                disabled={!importType}
              >
                Next: Upload File
              </Button>
            </div>
          </div>
        );

      case 'upload':
        return (
          <div className="space-y-4">
            {/* Sample Files Download Section */}
            <div className="bg-muted/50 p-4 rounded-lg border">
              <h4 className="font-medium mb-2">Sample CSV Files</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Download sample files to understand the required format:
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = '/samples/staff-import-sample.csv';
                    link.download = 'staff-import-sample.csv';
                    link.click();
                  }}
                >
                  Staff Sample
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = '/samples/leads-import-sample.csv';
                    link.download = 'leads-import-sample.csv';
                    link.click();
                  }}
                >
                  Leads Sample
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = '/samples/customers-import-sample.csv';
                    link.download = 'customers-import-sample.csv';
                    link.click();
                  }}
                >
                  Customers Sample
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = '/samples/import-guidelines.md';
                    link.download = 'import-guidelines.md';
                    link.click();
                  }}
                >
                  Guidelines
                </Button>
              </div>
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
                <p>Drop the CSV file here...</p>
              ) : (
                <div>
                  <p className="text-lg font-medium">Drag & drop a CSV file here</p>
                  <p className="text-muted-foreground">or click to select a file</p>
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

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep('select')}>
                Back
              </Button>
              <Button onClick={() => setStep('mapping')} disabled={!file}>
                Next: Map Fields
              </Button>
            </div>
          </div>
        );

      case 'mapping':
        return (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium mb-4">Map CSV Fields to Database Fields</h3>
              <div className="space-y-3">
                {headers.map(header => (
                  <div key={header} className="flex items-center gap-4">
                    <div className="w-1/3">
                      <Label className="font-medium">{header}</Label>
                    </div>
                    <div className="w-2/3">
                      <Select
                        value={fieldMapping[header] || 'no-import'}
                        onValueChange={(value) => 
                          setFieldMapping(prev => ({
                            ...prev,
                            [header]: value === 'no-import' ? undefined : value
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select field to map to" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="no-import">Don't import</SelectItem>
                          {getFieldOptions(importType).map(option => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep('upload')}>
                Back
              </Button>
              <Button onClick={handlePreview}>
                Preview Data
              </Button>
            </div>
          </div>
        );

      case 'preview':
        return (
          <div className="space-y-4">
            {validationErrors.length > 0 && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  {validationErrors.length} validation errors found. Please fix these before importing.
                </AlertDescription>
              </Alert>
            )}

            <div>
              <h3 className="text-lg font-medium mb-4">Data Preview</h3>
              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-2 text-left">Row</th>
                        {Object.values(fieldMapping).filter(Boolean).map(field => (
                          <th key={field} className="px-4 py-2 text-left">{field}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {preview.map((row) => (
                        <tr key={row.rowNumber} className="border-t">
                          <td className="px-4 py-2 font-medium">{row.rowNumber}</td>
                          {Object.entries(fieldMapping)
                            .filter(([_, field]) => field)
                            .map(([csvField, field]) => (
                            <td key={field} className="px-4 py-2">
                              {row.data[csvField]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep('mapping')}>
                Back
              </Button>
              <Button 
                onClick={handleStartImport}
                disabled={validationErrors.length > 0}
              >
                Start Import
              </Button>
            </div>
          </div>
        );

      case 'processing':
        return (
          <div className="space-y-4">
            <div className="text-center">
              <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-500" />
              <h3 className="text-lg font-medium">Import In Progress</h3>
              <p className="text-muted-foreground">
                Your data is being processed. This may take a few minutes.
              </p>
            </div>

            {currentJob && (
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{currentJob.processed_records} / {currentJob.total_records}</span>
                </div>
                <Progress 
                  value={(currentJob.processed_records / currentJob.total_records) * 100} 
                />
                
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {currentJob.successful_records}
                    </div>
                    <div className="text-sm text-muted-foreground">Successful</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-600">
                      {currentJob.failed_records}
                    </div>
                    <div className="text-sm text-muted-foreground">Failed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">
                      {currentJob.total_records - currentJob.processed_records}
                    </div>
                    <div className="text-sm text-muted-foreground">Remaining</div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-center">
              <Button onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle>Bulk Import</CardTitle>
        <CardDescription>
          Import multiple records from a CSV file
        </CardDescription>
      </CardHeader>
      <CardContent>
        {renderStepContent()}
      </CardContent>
    </Card>
  );
};

export default BulkImportWizard;