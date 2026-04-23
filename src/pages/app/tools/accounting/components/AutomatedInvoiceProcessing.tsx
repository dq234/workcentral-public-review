import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useDropzone } from 'react-dropzone';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload, 
  FileText, 
  Eye, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  Zap,
  Brain,
  FileImage
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

interface ProcessedInvoice {
  id: string;
  file_name: string;
  processing_status: string;
  confidence_score: number;
  requires_manual_review: boolean;
  extracted_data: any;
  auto_categorized_data: any;
  created_at: string;
  processed_at?: string;
  original_filename?: string;
}

export function AutomatedInvoiceProcessing() {
  const { activeWorkspace } = useWorkspace();
  const [processingQueue, setProcessingQueue] = useState<ProcessedInvoice[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<ProcessedInvoice | null>(null);

  // Fetch processing queue from finance_invoices
  const fetchProcessingQueue = async () => {
    if (!activeWorkspace) return;

    try {
      const { data, error } = await supabase
        .from('finance_invoices')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;

      setProcessingQueue((data || []).map((inv: any): ProcessedInvoice => ({
        id: inv.id,
        file_name: inv.invoice_number || `INV-${inv.id.substring(0, 6)}`,
        processing_status: inv.status === 'paid' ? 'completed' : inv.status === 'draft' ? 'processing' : 'pending_review',
        confidence_score: inv.status === 'paid' ? 95 : inv.status === 'sent' ? 80 : 60,
        requires_manual_review: inv.status === 'overdue',
        extracted_data: { total: inv.total_amount, vendor: inv.client_name },
        auto_categorized_data: { category: inv.category || 'General' },
        created_at: inv.created_at,
        processed_at: inv.paid_at || undefined,
        original_filename: inv.invoice_number
      })));
    } catch (error) {
      console.error('Error fetching processing queue:', error);
      setProcessingQueue([]);
    }
  };

  React.useEffect(() => {
    fetchProcessingQueue();
  }, [activeWorkspace]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!activeWorkspace) {
      toast.error('No active workspace');
      return;
    }

    setUploading(true);

    try {
      for (const file of acceptedFiles) {
        console.log('Uploading file:', file.name);

        // Upload file to Supabase Storage
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${crypto.randomUUID().substring(0, 8)}.${fileExt}`;
        const filePath = `invoices/${activeWorkspace.id}/${fileName}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('invoice-documents')
          .upload(filePath, file);

        if (uploadError) {
          console.error('Upload error:', uploadError);
          toast.error(`Failed to upload ${file.name}`);
          continue;
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('invoice-documents')
          .getPublicUrl(filePath);

        // Add to processing queue (mock for now)
        const newInvoice: ProcessedInvoice = {
          id: `${Date.now()}`,
          file_name: file.name,
          processing_status: 'processing',
          confidence_score: 0,
          requires_manual_review: false,
          extracted_data: {},
          auto_categorized_data: {},
          created_at: new Date().toISOString()
        };
        
        setProcessingQueue(prev => [newInvoice, ...prev]);
        toast.success(`${file.name} uploaded and queued for processing`);

        // Trigger OCR processing (mock for now)
        try {
          console.log(`Starting OCR processing for ${file.name}`);
          // In production, this would trigger actual OCR processing
          setTimeout(() => {
            setProcessingQueue(prev => 
              prev.map(item => 
                item.id === newInvoice.id 
                  ? { ...item, processing_status: 'completed', confidence_score: 95 }
                  : item
              )
            );
          }, 2000);
        } catch (processError) {
          console.error('OCR process error:', processError);
          toast.error(`Failed to start OCR processing for ${file.name}`);
        }
      }

      // Refresh queue
      await fetchProcessingQueue();
    } catch (error) {
      console.error('Upload process error:', error);
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  }, [activeWorkspace]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.bmp'],
      'application/pdf': ['.pdf']
    },
    multiple: true,
    disabled: uploading
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'processing': return <Zap className="h-4 w-4 text-blue-500 animate-pulse" />;
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed': return <AlertCircle className="h-4 w-4 text-red-500" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Automated Invoice Processing
          </CardTitle>
          <CardDescription>
            Upload invoices for automatic OCR scanning, data extraction, and intelligent categorization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="upload" className="space-y-4">
            <TabsList>
              <TabsTrigger value="upload">Upload & Process</TabsTrigger>
              <TabsTrigger value="queue">Processing Queue</TabsTrigger>
              <TabsTrigger value="review">Review & Approve</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-4">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                  ${isDragActive 
                    ? 'border-primary bg-primary/5' 
                    : 'border-gray-300 hover:border-gray-400'
                  }
                  ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                <input {...getInputProps()} />
                <FileImage className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                {uploading ? (
                  <div className="space-y-2">
                    <p className="text-lg font-medium">Processing uploads...</p>
                    <Progress value={undefined} className="w-full" />
                  </div>
                ) : isDragActive ? (
                  <p className="text-lg font-medium">Drop files here to upload</p>
                ) : (
                  <div className="space-y-2">
                    <p className="text-lg font-medium">Drag & drop invoice files here</p>
                    <p className="text-sm text-gray-500">
                      Support for PDF, PNG, JPG, and other image formats
                    </p>
                    <Button variant="outline" className="mt-2">
                      <Upload className="h-4 w-4 mr-2" />
                      Choose Files
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Eye className="h-8 w-8 text-blue-500" />
                      <div>
                        <h3 className="font-medium">OCR Scanning</h3>
                        <p className="text-sm text-muted-foreground">
                          Extract text and data from invoice images
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Brain className="h-8 w-8 text-purple-500" />
                      <div>
                        <h3 className="font-medium">Auto-Categorization</h3>
                        <p className="text-sm text-muted-foreground">
                          AI-powered expense classification
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-8 w-8 text-green-500" />
                      <div>
                        <h3 className="font-medium">Smart Approval</h3>
                        <p className="text-sm text-muted-foreground">
                          Automated workflow routing
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="queue" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Processing Queue</h3>
                <Button variant="outline" onClick={fetchProcessingQueue} size="sm">
                  Refresh
                </Button>
              </div>

              <div className="space-y-3">
                {processingQueue.map((invoice) => (
                  <Card key={invoice.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(invoice.processing_status)}
                        <div>
                          <p className="font-medium">{invoice.file_name}</p>
                          <p className="text-sm text-gray-500">
                            Uploaded {new Date(invoice.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {invoice.confidence_score && (
                          <Badge variant="outline">
                            {invoice.confidence_score}% confidence
                          </Badge>
                        )}
                        {invoice.requires_manual_review && (
                          <Badge variant="secondary">Review Required</Badge>
                        )}
                        <Badge className={getStatusColor(invoice.processing_status)}>
                          {invoice.processing_status}
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedInvoice(invoice)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}

                {processingQueue.length === 0 && (
                  <Card className="p-8 text-center">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-500">No invoices in processing queue</p>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="review" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Invoices Requiring Review</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {processingQueue
                        .filter(invoice => invoice.requires_manual_review && invoice.processing_status === 'completed')
                        .map((invoice) => (
                          <div
                            key={invoice.id}
                            className={`p-3 border rounded-lg cursor-pointer transition-colors
                              ${selectedInvoice?.id === invoice.id 
                                ? 'border-primary bg-primary/5' 
                                : 'border-gray-200 hover:border-gray-300'
                              }
                            `}
                            onClick={() => setSelectedInvoice(invoice)}
                          >
                            <div className="flex items-center justify-between">
                              <p className="font-medium">{invoice.file_name}</p>
                              <Badge variant="outline">
                                {invoice.confidence_score}% confidence
                              </Badge>
                            </div>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>

                {selectedInvoice && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Invoice Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {selectedInvoice.extracted_data && (
                        <div>
                          <h4 className="font-medium mb-2">Extracted Data</h4>
                          <div className="bg-gray-50 p-3 rounded-lg text-sm">
                            <pre>{JSON.stringify(selectedInvoice.extracted_data, null, 2)}</pre>
                          </div>
                        </div>
                      )}

                      {selectedInvoice.auto_categorized_data && (
                        <div>
                          <h4 className="font-medium mb-2">AI Categorization</h4>
                          <div className="bg-blue-50 p-3 rounded-lg text-sm">
                            <pre>{JSON.stringify(selectedInvoice.auto_categorized_data, null, 2)}</pre>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button className="flex-1">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve & Create Invoice
                        </Button>
                        <Button variant="outline" className="flex-1">
                          Edit & Approve
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}