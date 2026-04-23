import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  PlayCircle, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  FileText,
  Upload,
  Database,
  Monitor,
  TrendingUp,
  RefreshCw,
  Download,
  Clock,
  Users,
  DollarSign,
  Building
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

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
  started_at: string;
  completed_at: string;
  error_details: any;
}

interface TestScenario {
  id: string;
  name: string;
  description: string;
  type: 'zoho_import' | 'bulk_staff' | 'finance_data' | 'custom';
  status: 'pending' | 'running' | 'passed' | 'failed';
  data: any;
}

const MigrationTestingCenter: React.FC = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<ImportJob[]>([]);
  const [selectedJob, setSelectedJob] = useState<ImportJob | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [testScenarios, setTestScenarios] = useState<TestScenario[]>([]);
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);

  // Predefined test scenarios
  const defaultScenarios: TestScenario[] = [
    {
      id: 'zoho_staff_import',
      name: 'Zoho Staff Import',
      description: 'Test complete staff import from Zoho CRM with validation',
      type: 'zoho_import',
      status: 'pending',
      data: {
        importType: 'staff',
        sampleSize: 50,
        validationRules: ['email_format', 'required_fields', 'duplicate_check']
      }
    },
    {
      id: 'zoho_leads_bulk',
      name: 'Zoho Leads Bulk Import',
      description: 'Import large volume of leads with status tracking',
      type: 'zoho_import',
      status: 'pending',
      data: {
        importType: 'leads',
        sampleSize: 500,
        validationRules: ['email_format', 'phone_format', 'source_validation']
      }
    },
    {
      id: 'finance_migration',
      name: 'Financial Data Migration',
      description: 'Test invoice, expense, and payment data migration',
      type: 'finance_data',
      status: 'pending',
      data: {
        importType: 'mixed',
        components: ['invoices', 'expenses', 'payments'],
        validationRules: ['amount_validation', 'date_format', 'currency_check']
      }
    }
  ];

  useEffect(() => {
    setTestScenarios(defaultScenarios);
    loadImportJobs();
    
    if (realTimeUpdates) {
      const interval = setInterval(loadImportJobs, 5000); // Poll every 5 seconds
      return () => clearInterval(interval);
    }
  }, [realTimeUpdates]);

  const loadImportJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('bulk_import_jobs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error loading jobs:', error);
      toast.error('Failed to load import jobs');
    }
  };

  const runTestScenario = async (scenario: TestScenario) => {
    setTestScenarios(prev => prev.map(s => 
      s.id === scenario.id ? { ...s, status: 'running' } : s
    ));

    try {
      // Generate test data based on scenario
      const testData = generateTestData(scenario);
      
      // Create test job
      const { data: job, error: jobError } = await supabase
        .from('bulk_import_jobs')
        .insert({
          user_id: user?.id || '',
          workspace_id: user?.user_metadata?.workspace_id || '',
          import_type: scenario.data.importType,
          file_name: `test_${scenario.name.toLowerCase().replace(/\s+/g, '_')}.csv`,
          file_size: testData.length * 100, // Estimate
          total_records: testData.length,
          status: 'pending',
          field_mapping: getDefaultFieldMapping(scenario.data.importType),
          options: { test: true, scenario: scenario.id }
        })
        .select()
        .single();

      if (jobError) throw jobError;

      // Start processing
      await processTestData(job.id, testData, scenario);
      
      setTestScenarios(prev => prev.map(s => 
        s.id === scenario.id ? { ...s, status: 'passed' } : s
      ));
      
      toast.success(`Test scenario "${scenario.name}" completed successfully`);
      
    } catch (error) {
      console.error('Test scenario failed:', error);
      setTestScenarios(prev => prev.map(s => 
        s.id === scenario.id ? { ...s, status: 'failed' } : s
      ));
      toast.error(`Test scenario "${scenario.name}" failed`);
    }
  };

  const processTestData = async (jobId: string, testData: any[], scenario: TestScenario) => {
    try {
      const response = await fetch('https://hlfjigpwjrxxjowzealr.supabase.co/functions/v1/bulk-import-processor', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.REACT_APP_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhsZmppZ3B3anJ4eGpvd3plYWxyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzk0NDk1OTcsImV4cCI6MjA1NTAyNTU5N30.9TDAEPqhZ3SWRx2PL18SiA1W9UjyqTVgoDKczFxdH4I'}`
        },
        body: JSON.stringify({
          action: 'process',
          jobId,
          csvData: testData,
          fieldMapping: getDefaultFieldMapping(scenario.data.importType),
          options: { test: true }
        })
      });

      if (!response.ok) throw new Error('Processing failed');
      
      return await response.json();
    } catch (error) {
      throw new Error(`Processing failed: ${error.message}`);
    }
  };

  const generateTestData = (scenario: TestScenario) => {
    const { importType, sampleSize } = scenario.data;
    const data = [];

    for (let i = 0; i < sampleSize; i++) {
      switch (importType) {
        case 'staff':
          data.push({
            email: `test.user${i}@testcompany.com`,
            first_name: `TestFirst${i}`,
            last_name: `TestLast${i}`,
            department: ['Engineering', 'Sales', 'Marketing'][i % 3],
            position: `Test Position ${i}`,
            role: ['member', 'manager'][i % 2],
            start_date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          });
          break;
        case 'leads':
          data.push({
            name: `Test Lead ${i}`,
            email: `lead${i}@testcompany.com`,
            company: `Test Company ${i}`,
            phone: `+234801234${String(i).padStart(4, '0')}`,
            source: ['website', 'referral', 'social'][i % 3],
            status: ['new', 'contacted', 'qualified'][i % 3]
          });
          break;
      }
    }

    return data;
  };

  const getDefaultFieldMapping = (importType: string) => {
    switch (importType) {
      case 'staff':
        return {
          email: 'email',
          first_name: 'first_name',
          last_name: 'last_name',
          department: 'department',
          position: 'position',
          role: 'role',
          start_date: 'start_date'
        };
      case 'leads':
        return {
          name: 'name',
          email: 'email',
          company: 'company',
          phone: 'phone',
          source: 'source',
          status: 'status'
        };
      default:
        return {};
    }
  };

  const retryFailedJob = async (jobId: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('bulk_import_jobs')
        .update({ 
          status: 'pending',
          processed_records: 0,
          successful_records: 0,
          failed_records: 0,
          error_details: null,
          started_at: null,
          completed_at: null
        })
        .eq('id', jobId);

      if (error) throw error;
      
      toast.success('Job reset for retry');
      loadImportJobs();
    } catch (error) {
      toast.error('Failed to retry job');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'processing': return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />;
      default: return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      case 'failed': return 'text-red-600 bg-red-50 border-red-200';
      case 'processing': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'passed': return 'text-green-600 bg-green-50 border-green-200';
      case 'running': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getImportTypeIcon = (type: string) => {
    switch (type) {
      case 'staff': return <Users className="h-4 w-4" />;
      case 'leads': return <TrendingUp className="h-4 w-4" />;
      case 'customers': return <Building className="h-4 w-4" />;
      case 'invoices': return <FileText className="h-4 w-4" />;
      case 'expenses': return <DollarSign className="h-4 w-4" />;
      default: return <Database className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5 text-primary" />
            Migration Testing Center
          </CardTitle>
          <CardDescription>
            Comprehensive testing environment for Zoho data migration and bulk import processes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={loadImportJobs}
                disabled={isLoading}
              >
                <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
                Refresh
              </Button>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="realtime"
                  checked={realTimeUpdates}
                  onChange={(e) => setRealTimeUpdates(e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="realtime" className="text-sm">Real-time updates</label>
              </div>
            </div>
            <Badge variant="outline">
              {jobs.length} Total Jobs
            </Badge>
          </div>

          <Tabs defaultValue="scenarios" className="space-y-6">
            <TabsList>
              <TabsTrigger value="scenarios">Test Scenarios</TabsTrigger>
              <TabsTrigger value="jobs">Import Jobs</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="scenarios" className="space-y-4">
              <div className="grid gap-4">
                {testScenarios.map((scenario) => (
                  <Card key={scenario.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium">{scenario.name}</h4>
                            <Badge 
                              variant="outline" 
                              className={getStatusColor(scenario.status)}
                            >
                              {scenario.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {scenario.description}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>Type: {scenario.type}</span>
                            <span>Size: {scenario.data.sampleSize} records</span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => runTestScenario(scenario)}
                          disabled={scenario.status === 'running'}
                        >
                          {scenario.status === 'running' ? (
                            <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                          ) : (
                            <PlayCircle className="h-4 w-4 mr-2" />
                          )}
                          {scenario.status === 'running' ? 'Running...' : 'Run Test'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="jobs" className="space-y-4">
              <div className="grid gap-4">
                {jobs.map((job) => {
                  const progress = job.total_records > 0 
                    ? (job.processed_records / job.total_records) * 100 
                    : 0;

                  return (
                    <Card key={job.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            {getImportTypeIcon(job.import_type)}
                            <div>
                              <h4 className="font-medium">{job.file_name}</h4>
                              <p className="text-sm text-muted-foreground">
                                {job.import_type} • Created {new Date(job.created_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge 
                              variant="outline" 
                              className={cn("flex items-center gap-1", getStatusColor(job.status))}
                            >
                              {getStatusIcon(job.status)}
                              {job.status}
                            </Badge>
                            {job.status === 'failed' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => retryFailedJob(job.id)}
                              >
                                <RotateCcw className="h-4 w-4 mr-2" />
                                Retry
                              </Button>
                            )}
                          </div>
                        </div>

                        {job.status === 'processing' && (
                          <div className="mb-4">
                            <div className="flex items-center justify-between text-sm mb-2">
                              <span>Progress</span>
                              <span>{Math.round(progress)}%</span>
                            </div>
                            <Progress value={progress} className="h-2" />
                          </div>
                        )}

                        <div className="grid grid-cols-4 gap-4 text-center">
                          <div>
                            <p className="text-lg font-semibold">{job.total_records}</p>
                            <p className="text-xs text-muted-foreground">Total</p>
                          </div>
                          <div>
                            <p className="text-lg font-semibold text-green-600">{job.successful_records}</p>
                            <p className="text-xs text-muted-foreground">Success</p>
                          </div>
                          <div>
                            <p className="text-lg font-semibold text-red-600">{job.failed_records}</p>
                            <p className="text-xs text-muted-foreground">Failed</p>
                          </div>
                          <div>
                            <p className="text-lg font-semibold">{job.processed_records}</p>
                            <p className="text-xs text-muted-foreground">Processed</p>
                          </div>
                        </div>

                        {job.error_details && (
                          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-700 font-medium">Error Details:</p>
                            <p className="text-xs text-red-600 mt-1">
                              {JSON.stringify(job.error_details, null, 2)}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-8 w-8 text-green-500" />
                      <div>
                        <p className="text-sm text-muted-foreground">Success Rate</p>
                        <p className="text-2xl font-bold">
                          {jobs.length > 0 
                            ? Math.round((jobs.filter(j => j.status === 'completed').length / jobs.length) * 100)
                            : 0}%
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Database className="h-8 w-8 text-blue-500" />
                      <div>
                        <p className="text-sm text-muted-foreground">Total Records</p>
                        <p className="text-2xl font-bold">
                          {jobs.reduce((sum, job) => sum + job.total_records, 0)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Clock className="h-8 w-8 text-orange-500" />
                      <div>
                        <p className="text-sm text-muted-foreground">Avg. Processing Time</p>
                        <p className="text-2xl font-bold">
                          {jobs.filter(j => j.completed_at && j.started_at).length > 0
                            ? Math.round(
                                jobs
                                  .filter(j => j.completed_at && j.started_at)
                                  .reduce((sum, job) => {
                                    const start = new Date(job.started_at!).getTime();
                                    const end = new Date(job.completed_at!).getTime();
                                    return sum + (end - start);
                                  }, 0) / 
                                jobs.filter(j => j.completed_at && j.started_at).length / 
                                1000
                              )
                            : 0}s
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default MigrationTestingCenter;