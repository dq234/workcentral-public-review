import React, { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload, 
  CheckCircle, 
  AlertCircle, 
  Download, 
  RefreshCw, 
  FileText, 
  Database,
  TrendingUp,
  Users,
  DollarSign,
  Receipt,
  Package
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { detectZohoImportType, ZOHO_IMPORT_TEMPLATES } from './ZohoFieldMappingTemplates';
import BulkImportWizard from '@/components/admin/BulkImportWizard';

interface MigrationJob {
  id: string;
  import_type: string;
  status: string;
  total_records: number;
  processed_records: number;
  successful_records: number;
  failed_records: number;
  created_at: string;
  file_name: string;
  error_details?: any;
}

interface MigrationStats {
  totalJobs: number;
  completedJobs: number;
  totalRecords: number;
  successfulRecords: number;
  failedRecords: number;
}

const ZohoMigrationDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [migrationJobs, setMigrationJobs] = useState<MigrationJob[]>([]);
  const [stats, setStats] = useState<MigrationStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImportType, setSelectedImportType] = useState<string>('customers');

  useEffect(() => {
    loadMigrationData();
  }, []);

  const loadMigrationData = async () => {
    setIsLoading(true);
    try {
      const { data: jobs, error } = await supabase
        .from('bulk_import_jobs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      setMigrationJobs(jobs || []);
      
      // Calculate stats
      const totalJobs = jobs?.length || 0;
      const completedJobs = jobs?.filter(j => j.status === 'completed').length || 0;
      const totalRecords = jobs?.reduce((sum, j) => sum + (j.total_records || 0), 0) || 0;
      const successfulRecords = jobs?.reduce((sum, j) => sum + (j.successful_records || 0), 0) || 0;
      const failedRecords = jobs?.reduce((sum, j) => sum + (j.failed_records || 0), 0) || 0;

      setStats({
        totalJobs,
        completedJobs,
        totalRecords,
        successfulRecords,
        failedRecords
      });

    } catch (error: any) {
      toast.error(`Failed to load migration data: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const getImportTypeIcon = (type: string) => {
    switch (type) {
      case 'customers': return Users;
      case 'invoices': return Receipt;
      case 'expenses': return DollarSign;
      case 'items': return Package;
      case 'payments': return TrendingUp;
      default: return FileText;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="secondary" className="text-green-600">Completed</Badge>;
      case 'processing':
        return <Badge variant="outline" className="text-blue-600">Processing</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const downloadZohoTemplate = (importType: string) => {
    const template = ZOHO_IMPORT_TEMPLATES[importType as keyof typeof ZOHO_IMPORT_TEMPLATES];
    if (!template) return;

    const headers = template.mappings.map(m => m.zohoField);
    const csvContent = headers.join(',') + '\n';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zoho_${importType}_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Jobs</p>
                <p className="text-2xl font-bold">{stats?.totalJobs || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{stats?.completedJobs || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Records Migrated</p>
                <p className="text-2xl font-bold">{stats?.successfulRecords || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Failed Records</p>
                <p className="text-2xl font-bold">{stats?.failedRecords || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Import Options */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Zoho Import</CardTitle>
          <p className="text-sm text-muted-foreground">
            Start importing your Zoho Books/Billing data with pre-configured templates
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(ZOHO_IMPORT_TEMPLATES).map(([type, template]) => {
              const Icon = getImportTypeIcon(type);
              return (
                <Card key={type} className="border-2 hover:border-primary/50 cursor-pointer transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <Icon className="h-6 w-6 text-primary" />
                      <div>
                        <h3 className="font-medium">{template.name}</h3>
                        <p className="text-xs text-muted-foreground">{template.description}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => downloadZohoTemplate(type)}
                      >
                        <Download className="h-3 w-3 mr-1" />
                        Template
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => {
                          setSelectedImportType(type);
                          setActiveTab('import');
                        }}
                      >
                        Import
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Migration Workflow */}
      <Card>
        <CardHeader>
          <CardTitle>Migration Workflow</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-medium">1</div>
              <div className="flex-1">
                <h4 className="font-medium">Export from Zoho Books</h4>
                <p className="text-sm text-muted-foreground">Export your data as CSV from Zoho Books Reports section</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-medium">2</div>
              <div className="flex-1">
                <h4 className="font-medium">Import in Sequence</h4>
                <p className="text-sm text-muted-foreground">Import Customers → Items → Invoices → Payments → Expenses</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-medium">3</div>
              <div className="flex-1">
                <h4 className="font-medium">Validate & Review</h4>
                <p className="text-sm text-muted-foreground">Review imported data and resolve any validation errors</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderHistoryTab = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Migration History</h3>
        <Button variant="outline" onClick={loadMigrationData} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {migrationJobs.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Migration Jobs Yet</h3>
            <p className="text-muted-foreground mb-4">Start your first Zoho data import to see the history here.</p>
            <Button onClick={() => setActiveTab('import')}>
              Start Import
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {migrationJobs.map((job) => {
            const Icon = getImportTypeIcon(job.import_type);
            const successRate = job.total_records > 0 ? (job.successful_records / job.total_records) * 100 : 0;
            
            return (
              <Card key={job.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <Icon className="h-5 w-5 text-primary" />
                      <div>
                        <h4 className="font-medium">{job.file_name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {job.import_type.charAt(0).toUpperCase() + job.import_type.slice(1)} Import
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      {getStatusBadge(job.status)}
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(job.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {job.status === 'processing' && (
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Processing...</span>
                        <span>{job.processed_records}/{job.total_records}</span>
                      </div>
                      <Progress value={(job.processed_records / job.total_records) * 100} />
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total Records</p>
                      <p className="font-medium">{job.total_records}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Successful</p>
                      <p className="font-medium text-green-600">{job.successful_records}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Failed</p>
                      <p className="font-medium text-red-600">{job.failed_records}</p>
                    </div>
                  </div>

                  {job.status === 'completed' && (
                    <div className="mt-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Success Rate</span>
                        <span>{successRate.toFixed(1)}%</span>
                      </div>
                      <Progress value={successRate} className="h-2" />
                    </div>
                  )}

                  {job.error_details && (
                    <Alert className="mt-4">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        {typeof job.error_details === 'string' 
                          ? job.error_details 
                          : JSON.stringify(job.error_details)
                        }
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Zoho Books Migration Center</h1>
        <p className="text-muted-foreground">
          Seamlessly migrate your financial data from Zoho Books/Billing to WorkCentral
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="import">Import Data</TabsTrigger>
          <TabsTrigger value="history">Migration History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          {renderOverviewTab()}
        </TabsContent>

        <TabsContent value="import">
          <Card>
            <CardHeader>
              <CardTitle>Import Zoho Data</CardTitle>
              <p className="text-sm text-muted-foreground">
                Select the type of data you want to import and upload your Zoho CSV export
              </p>
            </CardHeader>
            <CardContent>
              <BulkImportWizard 
                importType={selectedImportType as any}
                onComplete={loadMigrationData}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          {renderHistoryTab()}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ZohoMigrationDashboard;