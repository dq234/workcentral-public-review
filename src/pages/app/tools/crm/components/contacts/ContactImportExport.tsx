import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Upload, 
  Download, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  X,
  FileSpreadsheet
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ImportResult {
  total: number;
  successful: number;
  failed: number;
  errors: Array<{
    row: number;
    field: string;
    message: string;
  }>;
}

interface ContactImportExportProps {
  onImportComplete?: (result: ImportResult) => void;
  onClose?: () => void;
}

const ContactImportExport: React.FC<ContactImportExportProps> = ({
  onImportComplete,
  onClose
}) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please select a CSV or Excel file",
          variant: "destructive"
        });
        return;
      }
      
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "File size must be less than 10MB",
          variant: "destructive"
        });
        return;
      }
      
      setSelectedFile(file);
    }
  };

  const simulateImport = async (file: File): Promise<ImportResult> => {
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setImportProgress(progress);
        
        if (progress >= 100) {
          clearInterval(interval);
          // Simulate some results
          resolve({
            total: 150,
            successful: 142,
            failed: 8,
            errors: [
              { row: 15, field: 'email', message: 'Invalid email format' },
              { row: 23, field: 'phone', message: 'Invalid phone number' },
              { row: 45, field: 'firstName', message: 'First name is required' },
              { row: 67, field: 'email', message: 'Duplicate email address' },
              { row: 89, field: 'email', message: 'Invalid email format' },
              { row: 101, field: 'lastName', message: 'Last name is required' },
              { row: 123, field: 'company', message: 'Company name too long' },
              { row: 134, field: 'phone', message: 'Invalid phone format' }
            ]
          });
        }
      }, 300);
    });
  };

  const handleImport = async () => {
    if (!selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select a file to import",
        variant: "destructive"
      });
      return;
    }

    setIsImporting(true);
    setImportProgress(0);
    setImportResult(null);

    try {
      const result = await simulateImport(selectedFile);
      setImportResult(result);
      
      toast({
        title: "Import Completed",
        description: `Successfully imported ${result.successful} out of ${result.total} contacts`,
      });
      
      onImportComplete?.(result);
    } catch (error) {
      toast({
        title: "Import Failed",
        description: "An error occurred during import",
        variant: "destructive"
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      // Simulate export delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create CSV content
      const csvContent = `First Name,Last Name,Email,Phone,Company,Position,Status,Source,Tags,Notes
John,Doe,john.doe@example.com,+1-555-0123,Tech Corp,CEO,customer,Website,"Enterprise,VIP",Important client
Jane,Smith,jane.smith@startup.com,+1-555-0124,StartupCo,Founder,prospect,Referral,Startup,Promising lead
Bob,Johnson,bob.j@enterprise.com,+1-555-0125,Enterprise Solutions,CTO,lead,LinkedIn,"Enterprise,Technical",Follow up needed`;
      
      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `contacts_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Export Successful",
        description: "Contacts have been exported to CSV file",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "An error occurred during export",
        variant: "destructive"
      });
    } finally {
      setIsExporting(false);
    }
  };

  const downloadTemplate = () => {
    const templateContent = `First Name,Last Name,Email,Phone,Company,Position,Status,Source,Tags,Notes
John,Doe,john.doe@example.com,+1-555-0123,Acme Corp,Manager,lead,Website,VIP,Sample contact`;
    
    const blob = new Blob([templateContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = 'contact_import_template.csv';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Import & Export Contacts</h2>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Import Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Import Contacts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8">
                <FileSpreadsheet className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Upload a CSV or Excel file with your contacts
                </p>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isImporting}
                >
                  Select File
                </Button>
              </div>
            </div>

            {selectedFile && (
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                <FileText className="h-4 w-4" />
                <span className="text-sm font-medium">{selectedFile.name}</span>
                <Badge variant="secondary" className="ml-auto">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </Badge>
              </div>
            )}

            {isImporting && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Importing contacts...</span>
                  <span>{importProgress}%</span>
                </div>
                <Progress value={importProgress} className="w-full" />
              </div>
            )}

            {importResult && (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Import completed: {importResult.successful} successful, {importResult.failed} failed out of {importResult.total} total contacts.
                </AlertDescription>
              </Alert>
            )}

            {importResult && importResult.errors.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    Import Errors ({importResult.errors.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {importResult.errors.slice(0, 5).map((error, index) => (
                      <div key={index} className="text-sm border-l-2 border-destructive pl-3">
                        <span className="font-medium">Row {error.row}:</span>{' '}
                        <span className="text-muted-foreground">{error.field}</span> - {error.message}
                      </div>
                    ))}
                    {importResult.errors.length > 5 && (
                      <p className="text-sm text-muted-foreground">
                        ...and {importResult.errors.length - 5} more errors
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex gap-2">
              <Button
                onClick={handleImport}
                disabled={!selectedFile || isImporting}
                className="flex-1"
              >
                {isImporting ? 'Importing...' : 'Import Contacts'}
              </Button>
              <Button variant="outline" onClick={downloadTemplate}>
                <Download className="h-4 w-4 mr-2" />
                Template
              </Button>
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p>• Supported formats: CSV, Excel (.xlsx, .xls)</p>
              <p>• Maximum file size: 10MB</p>
              <p>• Required fields: First Name, Last Name, Email</p>
            </div>
          </CardContent>
        </Card>

        {/* Export Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Export Contacts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center p-8">
              <FileSpreadsheet className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground mb-4">
                Export all your contacts to a CSV file
              </p>
              <Button
                onClick={handleExport}
                disabled={isExporting}
                className="w-full"
              >
                {isExporting ? 'Exporting...' : 'Export All Contacts'}
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Export includes:</Label>
                <ul className="text-xs text-muted-foreground mt-2 space-y-1">
                  <li>• All contact information</li>
                  <li>• Contact status and source</li>
                  <li>• Tags and notes</li>
                  <li>• Company information</li>
                  <li>• Contact dates</li>
                </ul>
              </div>

              <div>
                <Label className="text-sm font-medium">Format options:</Label>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline">CSV</Badge>
                  <Badge variant="outline" className="opacity-50">Excel (Expanding)</Badge>
                  <Badge variant="outline" className="opacity-50">PDF (Expanding)</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Import Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Import Guidelines</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2">Required Fields</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• First Name</li>
                <li>• Last Name</li>
                <li>• Email (must be valid format)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Optional Fields</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Phone, Company, Position</li>
                <li>• Status (lead, prospect, customer, inactive)</li>
                <li>• Source, Tags, Notes</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Data Format</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Tags: comma-separated values</li>
                <li>• Phone: any common format</li>
                <li>• Status: must match predefined values</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Best Practices</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Use the provided template</li>
                <li>• Remove duplicates before import</li>
                <li>• Verify email formats</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContactImportExport;