import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Upload, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface BatchResult {
  processed_count: number;
  created_count: number;
  updated_count: number;
  error_count: number;
  success: boolean;
}

interface BatchProgress {
  batchNumber: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  result?: BatchResult;
}

const CustomerBatchImport: React.FC = () => {
  const [csvText, setCsvText] = useState('');
  const [processing, setProcessing] = useState(false);
  const [parsedData, setParsedData] = useState<any>(null);
  const [batches, setBatches] = useState<BatchProgress[]>([]);
  const [currentBatch, setCurrentBatch] = useState(1);
  const [userWorkspaceId, setUserWorkspaceId] = useState<string | null>(null);

  // Get user's workspace ID on component mount
  useEffect(() => {
    const getUserWorkspace = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Get user's profile to find their active workspace
        const { data: profile } = await supabase
          .from('profiles')
          .select('workspace_id, active_workspace')
          .eq('id', user.id)
          .single();

        if (profile?.active_workspace || profile?.workspace_id) {
          setUserWorkspaceId(profile.active_workspace || profile.workspace_id);
        } else {
          // If no active workspace, get the first workspace they're a member of
          const { data: workspaces } = await supabase
            .from('workspace_members')
            .select('workspace_id')
            .eq('user_id', user.id)
            .limit(1);

          if (workspaces && workspaces.length > 0) {
            setUserWorkspaceId(workspaces[0].workspace_id);
          }
        }
      } catch (error) {
        console.error('Error getting user workspace:', error);
        toast.error('Failed to determine workspace');
      }
    };

    getUserWorkspace();
  }, []);

  const parseCSVText = async () => {
    if (!csvText.trim()) {
      toast.error('Please paste CSV data first');
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('customer-batch-import', {
        body: {
          action: 'parse_csv_text',
          data: { csvText }
        }
      });

      if (error) throw error;

      setParsedData(data);
      toast.success(`Parsed ${data.count} customer records`);

      // Create batches of 100 records each
      const batchSize = 100;
      const totalBatches = Math.ceil(data.records.length / batchSize);
      const newBatches: BatchProgress[] = [];

      for (let i = 0; i < totalBatches; i++) {
        newBatches.push({
          batchNumber: i + 1,
          status: 'pending'
        });
      }

      setBatches(newBatches);
      setCurrentBatch(1);

    } catch (error) {
      console.error('Error parsing CSV:', error);
      toast.error('Failed to parse CSV data');
    }
  };

  const processBatch = async (batchNumber: number) => {
    if (!parsedData || !userWorkspaceId) {
      toast.error('No workspace ID available for import');
      return;
    }

    const batchSize = 100;
    const startIndex = (batchNumber - 1) * batchSize;
    const endIndex = Math.min(startIndex + batchSize, parsedData.records.length);
    const batchRecords = parsedData.records.slice(startIndex, endIndex);

    // Update batch status to processing
    setBatches(prev => prev.map(batch => 
      batch.batchNumber === batchNumber 
        ? { ...batch, status: 'processing' }
        : batch
    ));

    try {
      const { data, error } = await supabase.functions.invoke('customer-batch-import', {
        body: {
          action: 'process_batch',
          data: {
            csvData: batchRecords,
            batchNumber,
            workspaceId: userWorkspaceId
          }
        }
      });

      if (error) throw error;

      // Update batch status to completed
      setBatches(prev => prev.map(batch => 
        batch.batchNumber === batchNumber 
          ? { ...batch, status: 'completed', result: data.result }
          : batch
      ));

      toast.success(`Batch ${batchNumber} completed: ${data.result.processed_count} records processed`);

      return data.result;

    } catch (error) {
      console.error(`Error processing batch ${batchNumber}:`, error);
      
      // Update batch status to error
      setBatches(prev => prev.map(batch => 
        batch.batchNumber === batchNumber 
          ? { ...batch, status: 'error' }
          : batch
      ));

      toast.error(`Batch ${batchNumber} failed`);
      throw error;
    }
  };

  const processAllBatches = async () => {
    if (!parsedData || batches.length === 0) {
      toast.error('No data to process');
      return;
    }

    setProcessing(true);
    let totalProcessed = 0;
    let totalCreated = 0;
    let totalUpdated = 0;
    let totalErrors = 0;

    try {
      for (const batch of batches) {
        if (batch.status === 'pending') {
          const result = await processBatch(batch.batchNumber);
          totalProcessed += result.processed_count;
          totalCreated += result.created_count;
          totalUpdated += result.updated_count;
          totalErrors += result.error_count;
        }
      }

      toast.success(
        `Import completed! ${totalProcessed} total records processed. ` +
        `${totalCreated} created, ${totalUpdated} updated, ${totalErrors} errors.`
      );

    } catch (error) {
      console.error('Error during batch processing:', error);
    } finally {
      setProcessing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'processing':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default:
        return <div className="h-4 w-4 rounded-full border-2 border-gray-300" />;
    }
  };

  const completedBatches = batches.filter(b => b.status === 'completed').length;
  const progressPercentage = batches.length > 0 ? (completedBatches / batches.length) * 100 : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Customer Data Import
          </CardTitle>
          <CardDescription>
            Import customer data from Zoho in batches. Paste your CSV data below and process in chunks of 100 records.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label htmlFor="csv-data" className="block text-sm font-medium mb-2">
              CSV Data (Tab-separated)
            </label>
            <Textarea
              id="csv-data"
              placeholder="Paste your CSV data here (including headers)..."
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              rows={8}
              className="font-mono text-sm"
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={parseCSVText} disabled={!csvText.trim() || processing}>
              Parse CSV Data
            </Button>
            
            {parsedData && userWorkspaceId && (
              <Button 
                onClick={processAllBatches} 
                disabled={processing || batches.length === 0 || !userWorkspaceId}
                variant="default"
              >
                {processing ? 'Processing...' : `Process All Batches (${batches.length})`}
              </Button>
            )}
            
            {parsedData && !userWorkspaceId && (
              <Alert>
                <AlertDescription>
                  Unable to determine your workspace. Please refresh the page and try again.
                </AlertDescription>
              </Alert>
            )}
          </div>

          {parsedData && (
            <Alert>
              <AlertDescription>
                Parsed {parsedData.count} customer records. Ready to process in {batches.length} batches.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {batches.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Import Progress</CardTitle>
            <CardDescription>
              Processing {parsedData?.count} records in {batches.length} batches
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Progress</span>
                <span>{completedBatches} / {batches.length} batches completed</span>
              </div>
              <Progress value={progressPercentage} className="w-full" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {batches.map((batch) => (
                <div 
                  key={batch.batchNumber}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    {getStatusIcon(batch.status)}
                    <span className="font-medium">Batch {batch.batchNumber}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={
                        batch.status === 'completed' ? 'default' :
                        batch.status === 'error' ? 'destructive' :
                        batch.status === 'processing' ? 'secondary' : 'outline'
                      }
                    >
                      {batch.status}
                    </Badge>
                    
                    {batch.result && (
                      <span className="text-xs text-muted-foreground">
                        {batch.result.processed_count} processed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {batches.some(b => b.result) && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Summary</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Total Processed:</span>
                    <div className="font-medium">
                      {batches.reduce((sum, b) => sum + (b.result?.processed_count || 0), 0)}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Created:</span>
                    <div className="font-medium text-green-600">
                      {batches.reduce((sum, b) => sum + (b.result?.created_count || 0), 0)}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Updated:</span>
                    <div className="font-medium text-blue-600">
                      {batches.reduce((sum, b) => sum + (b.result?.updated_count || 0), 0)}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Errors:</span>
                    <div className="font-medium text-red-600">
                      {batches.reduce((sum, b) => sum + (b.result?.error_count || 0), 0)}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CustomerBatchImport;