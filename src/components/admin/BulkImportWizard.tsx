import React, { useState, useCallback } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useDropzone } from 'react-dropzone';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import Papa from 'papaparse';
import { detectZohoImportType, autoMapZohoFields, ZOHO_IMPORT_TEMPLATES } from '@/components/zoho/ZohoFieldMappingTemplates';

interface BulkImportWizardProps {
  importType: 'staff' | 'leads' | 'invoices' | 'expenses' | 'budgets' | 'customers' | 'items' | 'payments';
  onComplete?: () => void;
}

interface ImportJob {
  id: string;
  status: string;
  total_records: number;
  processed_records: number;
  successful_records: number;
  failed_records: number;
  error_details: any;
  validation_errors: any;
  preview_data: any;
}

const BulkImportWizard: React.FC<BulkImportWizardProps> = ({ importType, onComplete }) => {
  const [step, setStep] = useState<'upload' | 'mapping' | 'preview' | 'processing' | 'complete'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [csvData, setCsvData] = useState<any[]>([]);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importJob, setImportJob] = useState<ImportJob | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const getTargetFields = () => {
    switch (importType) {
      case 'staff':
        return [
          { key: 'email', label: 'Email *', required: true },
          { key: 'first_name', label: 'First Name *', required: true },
          { key: 'last_name', label: 'Last Name *', required: true },
          { key: 'employee_id', label: 'Employee ID', required: false },
          { key: 'department', label: 'Department', required: false },
          { key: 'position', label: 'Position', required: false },
          { key: 'role', label: 'Role', required: false },
          { key: 'internal_team_role', label: 'Team Role', required: false },
          { key: 'start_date', label: 'Start Date', required: false },
          { key: 'employment_type', label: 'Employment Type', required: false }
        ];
      case 'leads':
        return [
          { key: 'name', label: 'Name *', required: true },
          { key: 'email', label: 'Email *', required: true },
          { key: 'company', label: 'Company', required: false },
          { key: 'phone', label: 'Phone', required: false },
          { key: 'source', label: 'Source', required: false },
          { key: 'status', label: 'Status', required: false },
          { key: 'priority', label: 'Priority', required: false },
          { key: 'notes', label: 'Notes', required: false },
          { key: 'assigned_to', label: 'Assigned To', required: false }
        ];
      case 'invoices':
        return [
          { key: 'invoice_number', label: 'Invoice Number *', required: true },
          { key: 'customer_name', label: 'Customer Name *', required: true },
          { key: 'customer_email', label: 'Customer Email', required: false },
          { key: 'invoice_date', label: 'Invoice Date *', required: true },
          { key: 'due_date', label: 'Due Date', required: false },
          { key: 'subtotal_amount', label: 'Subtotal Amount *', required: true },
          { key: 'tax_amount', label: 'Tax Amount', required: false },
          { key: 'total_amount', label: 'Total Amount *', required: true },
          { key: 'status', label: 'Status', required: false },
          { key: 'currency', label: 'Currency', required: false },
          { key: 'notes', label: 'Notes', required: false }
        ];
      case 'expenses':
        return [
          { key: 'description', label: 'Description *', required: true },
          { key: 'amount', label: 'Amount *', required: true },
          { key: 'expense_date', label: 'Expense Date *', required: true },
          { key: 'category', label: 'Category', required: false },
          { key: 'vendor_name', label: 'Vendor Name', required: false },
          { key: 'payment_method', label: 'Payment Method', required: false },
          { key: 'reference_number', label: 'Reference Number', required: false },
          { key: 'tax_amount', label: 'Tax Amount', required: false },
          { key: 'currency', label: 'Currency', required: false },
          { key: 'notes', label: 'Notes', required: false }
        ];
      case 'budgets':
        return [
          { key: 'name', label: 'Budget Name *', required: true },
          { key: 'budget_amount', label: 'Budget Amount *', required: true },
          { key: 'period_start', label: 'Period Start *', required: true },
          { key: 'period_end', label: 'Period End *', required: true },
          { key: 'budget_type', label: 'Budget Type', required: false },
          { key: 'category', label: 'Category', required: false },
          { key: 'currency', label: 'Currency', required: false },
          { key: 'alert_threshold', label: 'Alert Threshold %', required: false },
          { key: 'description', label: 'Description', required: false }
        ];
      case 'customers':
        return [
          { key: 'zoho_account_id', label: 'Zoho Account ID', required: false },
          { key: 'zoho_account_name', label: 'Zoho Account Name', required: false },
          { key: 'name', label: 'Customer Name *', required: true },
          { key: 'email', label: 'Email *', required: true },
          { key: 'phone', label: 'Phone', required: false },
          { key: 'mobile', label: 'Mobile', required: false },
          { key: 'company_name', label: 'Company Name', required: false },
          { key: 'address', label: 'Address', required: false },
          { key: 'city', label: 'City', required: false },
          { key: 'state', label: 'State', required: false },
          { key: 'zip_code', label: 'ZIP Code', required: false },
          { key: 'country', label: 'Country', required: false },
          { key: 'tax_number', label: 'Tax Number', required: false },
          { key: 'payment_terms', label: 'Payment Terms', required: false },
          { key: 'currency', label: 'Currency', required: false },
          { key: 'status', label: 'Status', required: false }
        ];
      case 'items':
        return [
          { key: 'name', label: 'Item Name *', required: true },
          { key: 'sku', label: 'SKU', required: false },
          { key: 'description', label: 'Description', required: false },
          { key: 'unit_price', label: 'Unit Price *', required: true },
          { key: 'unit', label: 'Unit', required: false },
          { key: 'tax_rate', label: 'Tax Rate %', required: false },
          { key: 'category', label: 'Category', required: false },
          { key: 'status', label: 'Status', required: false }
        ];
      case 'payments':
        return [
          { key: 'payment_number', label: 'Payment Number', required: false },
          { key: 'invoice_number', label: 'Invoice Number *', required: true },
          { key: 'customer_name', label: 'Customer Name *', required: true },
          { key: 'payment_date', label: 'Payment Date *', required: true },
          { key: 'amount', label: 'Amount *', required: true },
          { key: 'payment_method', label: 'Payment Method', required: false },
          { key: 'reference_number', label: 'Reference Number', required: false },
          { key: 'notes', label: 'Notes', required: false }
        ];
      default:
        return [];
    }
  };

  const targetFields = getTargetFields();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setFile(file);
    setIsLoading(true);

    Papa.parse(file, {
      complete: (results) => {
        const data = results.data as any[];
        const headers = data[0] as string[];
        const rows = data.slice(1).filter(row => row.some((cell: any) => cell?.toString().trim()));
        
        setCsvHeaders(headers);
        setCsvData(rows.map(row => {
          const obj: Record<string, any> = {};
          headers.forEach((header, index) => {
            obj[header] = row[index];
          });
          return obj;
        }));
        
        // Detect if this is a Zoho export and auto-map accordingly
        const detectedType = detectZohoImportType(headers);
        let autoMapping: Record<string, string> = {};
        
        if (detectedType && detectedType === importType) {
          // Use Zoho-specific auto-mapping
          autoMapping = autoMapZohoFields(headers, importType);
        } else {
          // Use generic auto-mapping
          headers.forEach(header => {
            const lowerHeader = header.toLowerCase().replace(/[^a-z]/g, '');
            const match = targetFields.find(field => 
              field.key.toLowerCase().replace('_', '') === lowerHeader ||
              field.label.toLowerCase().replace(/[^a-z]/g, '') === lowerHeader
            );
            if (match) {
              autoMapping[header] = match.key;
            }
          });
        }
        
        setFieldMapping(autoMapping);
        setStep('mapping');
        setIsLoading(false);
      },
      header: false,
      error: (error) => {
        toast.error(`Error parsing CSV: ${error.message}`);
        setIsLoading(false);
      }
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls', '.xlsx']
    },
    maxFiles: 1
  });

  const handlePreview = async () => {
    if (!csvData.length || !fieldMapping) {
      toast.error('Please upload CSV data and configure field mapping');
      return;
    }

    if (!importType) {
      toast.error('Please select an import type');
      return;
    }

    // Validate field mapping has at least one mapped field
    const mappedFields = Object.values(fieldMapping).filter(value => value && value !== 'undefined');
    if (mappedFields.length === 0) {
      toast.error('Please map at least one field before previewing');
      return;
    }

    setIsLoading(true);
    try {
      console.log('Sending preview request:', {
        importType,
        fieldMapping,
        csvDataLength: csvData.length
      });

      const { data, error } = await supabase.functions.invoke('bulk-import-processor', {
        body: {
          action: 'preview',
          csvData: csvData.slice(0, 5),
          fieldMapping,
          options: {
            importType
          }
        }
      });

      if (error) {
        console.error('Preview error:', error);
        throw error;
      }
      
      console.log('Preview response:', data);
      setPreviewData(data.preview);
      setStep('preview');
      toast.success(`Preview generated for ${data.totalRows} records`);
    } catch (error: any) {
      console.error('Preview error:', error);
      toast.error(`Preview failed: ${error.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImport = async () => {
    if (!csvData.length || !fieldMapping) return;

    setIsLoading(true);
    try {
      // Create import job record
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('Not authenticated');

      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.user.id)
        .single();

      // Determine if this is a Zoho import with account-mastered workspace resolution
      const isZohoAccountMastered = csvData.some(row => {
        const accountIdKey = Object.keys(fieldMapping).find(k => fieldMapping[k] === 'zoho_account_id');
        return accountIdKey && row[accountIdKey];
      });

      const { data: job, error: jobError } = await supabase
        .from('bulk_import_jobs')
        .insert({
          workspace_id: profile?.workspace_id,
          user_id: user.user.id,
          import_type: importType,
          file_name: file?.name || 'unknown',
          file_size: file?.size || 0,
          total_records: csvData.length,
          field_mapping: fieldMapping,
          options: { 
            importType, 
            workspaceId: isZohoAccountMastered ? null : profile?.workspace_id,
            userId: user.user.id,
            zohoAccountMastered: isZohoAccountMastered
          }
        })
        .select()
        .single();

      if (jobError) throw jobError;
      
      setImportJob(job);
      setStep('processing');

      // Start processing
      const { data, error } = await supabase.functions.invoke('bulk-import-processor', {
        body: {
          action: 'process',
          jobId: job.id,
          csvData,
          fieldMapping,
          options: { 
            importType, 
            workspaceId: isZohoAccountMastered ? null : profile?.workspace_id,
            userId: user.user.id,
            zohoAccountMastered: isZohoAccountMastered
          }
        }
      });

      if (error) throw error;

      // Fetch final job status
      const { data: finalJob } = await supabase
        .from('bulk_import_jobs')
        .select('*')
        .eq('id', job.id)
        .single();

      setImportJob(finalJob);
      setStep('complete');
      
      toast.success(`Import completed: ${data.successful} successful, ${data.failed} failed`);
      
      if (onComplete) onComplete();

    } catch (error: any) {
      toast.error(`Import failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadTemplate = () => {
    const headers = targetFields.map(field => field.label.replace(' *', ''));
    const csvContent = headers.join(',') + '\n';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${importType}_import_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Bulk Import {
            importType === 'staff' ? 'Staff' :
            importType === 'leads' ? 'Leads' :
            importType === 'invoices' ? 'Invoices' :
            importType === 'expenses' ? 'Expenses' :
            importType === 'budgets' ? 'Budgets' :
            importType === 'customers' ? 'Customers' :
            importType === 'items' ? 'Items' :
            importType === 'payments' ? 'Payments' : 'Data'
          }</h2>
          <p className="text-muted-foreground">Import multiple records from a CSV file (Zoho Books/Billing compatible)</p>
        </div>
        <Button variant="outline" onClick={downloadTemplate}>
          <Download className="h-4 w-4 mr-2" />
          Download Template
        </Button>
      </div>

      {/* Step 1: File Upload */}
      {step === 'upload' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload CSV File
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'
              }`}
            >
              <input {...getInputProps()} />
              <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              {isDragActive ? (
                <p>Drop the CSV file here...</p>
              ) : (
                <div>
                  <p className="text-lg font-medium">Drag & drop a CSV file here</p>
                  <p className="text-sm text-muted-foreground">or click to select a file</p>
                </div>
              )}
            </div>
            
            {file && (
              <Alert className="mt-4">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  File selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Field Mapping */}
      {step === 'mapping' && (
        <Card>
          <CardHeader>
            <CardTitle>Map CSV Columns</CardTitle>
            <p className="text-sm text-muted-foreground">
              Match your CSV columns to the target fields. Found {csvData.length} records.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {targetFields.map((field) => (
              <div key={field.key} className="grid grid-cols-2 gap-4 items-center">
                <Label className="flex items-center gap-2">
                  {field.label}
                  {field.required && <Badge variant="destructive" className="text-xs">Required</Badge>}
                </Label>
                <Select
                  value={Object.keys(fieldMapping).find(header => fieldMapping[header] === field.key) || 'no-mapping'}
                  onValueChange={(value) => {
                    setFieldMapping(prev => {
                      const updated = { ...prev };
                      // Remove this target field from other mappings
                      Object.keys(updated).forEach(header => {
                        if (updated[header] === field.key) {
                          delete updated[header];
                        }
                      });
                      // Set new mapping
                      if (value && value !== 'no-mapping') {
                        updated[value] = field.key;
                      }
                      return updated;
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select CSV column..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="no-mapping">No mapping</SelectItem>
                    {csvHeaders.map((header) => (
                      <SelectItem key={header} value={header}>
                        {header}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
            
            <div className="flex gap-2 pt-4">
              <Button onClick={() => setStep('upload')} variant="outline">
                Back
              </Button>
              <Button 
                onClick={handlePreview}
                disabled={isLoading || Object.keys(fieldMapping).length === 0}
              >
                Preview Import
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Preview */}
      {step === 'preview' && (
        <Card>
          <CardHeader>
            <CardTitle>Preview Import Data</CardTitle>
            <p className="text-sm text-muted-foreground">
              Review the first 5 records before importing {csvData.length} total records.
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {previewData.map((record, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">Row {record.rowNumber}</span>
                    {record.validation?.isValid ? (
                      <Badge variant="secondary" className="text-green-600">Valid</Badge>
                    ) : (
                      <Badge variant="destructive">Invalid</Badge>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong>Mapped Data:</strong>
                      <pre className="mt-1 text-xs bg-muted p-2 rounded">
                        {JSON.stringify(record.mappedData, null, 2)}
                      </pre>
                    </div>
                    <div>
                      <strong>Original Data:</strong>
                      <pre className="mt-1 text-xs bg-muted p-2 rounded">
                        {JSON.stringify(record.originalData, null, 2)}
                      </pre>
                    </div>
                  </div>
                  
                  {record.validation?.errors?.length > 0 && (
                    <Alert className="mt-2">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        {record.validation.errors.join(', ')}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={() => setStep('mapping')} variant="outline">
                Back to Mapping
              </Button>
              <Button onClick={handleImport} disabled={isLoading}>
                Start Import
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Processing */}
      {step === 'processing' && importJob && (
        <Card>
          <CardHeader>
            <CardTitle>Processing Import</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Progress 
                value={(importJob.processed_records / importJob.total_records) * 100} 
                className="w-full"
              />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>Total Records: {importJob.total_records}</div>
                <div>Processed: {importJob.processed_records}</div>
                <div className="text-green-600">Successful: {importJob.successful_records}</div>
                <div className="text-red-600">Failed: {importJob.failed_records}</div>
              </div>
              <Badge variant="secondary">{importJob.status}</Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 5: Complete */}
      {step === 'complete' && importJob && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Import Complete
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{importJob.successful_records}</div>
                  <div className="text-sm text-green-700">Successful</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{importJob.failed_records}</div>
                  <div className="text-sm text-red-700">Failed</div>
                </div>
              </div>
              
              {importJob.error_details?.length > 0 && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium">Import Errors:</div>
                    <ul className="mt-2 list-disc list-inside text-sm">
                      {importJob.error_details.slice(0, 5).map((error: any, index: number) => (
                        <li key={index}>Row {error.row}: {error.error}</li>
                      ))}
                    </ul>
                    {importJob.error_details.length > 5 && (
                      <p className="text-sm text-muted-foreground mt-2">
                        And {importJob.error_details.length - 5} more errors...
                      </p>
                    )}
                  </AlertDescription>
                </Alert>
              )}

              <Button onClick={() => {
                setStep('upload');
                setFile(null);
                setCsvData([]);
                setFieldMapping({});
                setImportJob(null);
                setPreviewData([]);
              }}>
                Start New Import
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BulkImportWizard;