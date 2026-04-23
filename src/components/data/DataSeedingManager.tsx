import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Database, 
  Play, 
  Pause, 
  RefreshCw, 
  Download, 
  Upload, 
  Settings, 
  CheckCircle, 
  AlertTriangle,
  Info,
  Users,
  FileText,
  DollarSign,
  Calendar,
  Building,
  Zap,
  Globe,
  Lock
} from 'lucide-react';
import { toast } from 'sonner';

interface DataSource {
  id: string;
  name: string;
  type: 'api' | 'database' | 'file' | 'service';
  status: 'connected' | 'disconnected' | 'error' | 'syncing';
  lastSync: string | null;
  recordCount: number;
  autoSync: boolean;
  syncInterval: number; // minutes
  config: Record<string, any>;
  tables: string[];
}

interface SeedingJob {
  id: string;
  name: string;
  dataSource: string;
  targetTables: string[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  recordsProcessed: number;
  totalRecords: number;
  startedAt: string | null;
  completedAt: string | null;
  errors: string[];
}

const DataSeedingManager: React.FC = () => {
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [seedingJobs, setSeedingJobs] = useState<SeedingJob[]>([]);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [newSourceConfig, setNewSourceConfig] = useState({
    name: '',
    type: 'api' as 'api' | 'database' | 'file' | 'service',
    endpoint: '',
    apiKey: '',
    database: '',
    username: '',
    password: ''
  });

  useEffect(() => {
    // Empty state — connect real data sources via the configuration panel
    setDataSources([]);
    setSeedingJobs([]);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'disconnected': return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'error': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'syncing': return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-100 text-green-800';
      case 'disconnected': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'syncing': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'running': return 'bg-blue-100 text-blue-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'database': return <Database className="h-4 w-4" />;
      case 'api': return <Globe className="h-4 w-4" />;
      case 'file': return <FileText className="h-4 w-4" />;
      case 'service': return <Zap className="h-4 w-4" />;
      default: return <Database className="h-4 w-4" />;
    }
  };

  const connectDataSource = async () => {
    if (!newSourceConfig.name.trim()) {
      toast.error('Please enter a data source name');
      return;
    }

    setIsConnecting(true);
    try {
      // Simulate connection attempt
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newSource: DataSource = {
        id: Date.now().toString(),
        name: newSourceConfig.name,
        type: newSourceConfig.type,
        status: 'connected',
        lastSync: new Date().toISOString(),
        recordCount: Math.floor(Math.random() * 10000),
        autoSync: false,
        syncInterval: 60,
        config: { ...newSourceConfig },
        tables: ['table1', 'table2', 'table3'] // Mock tables
      };

      setDataSources(prev => [...prev, newSource]);
      setNewSourceConfig({
        name: '',
        type: 'api',
        endpoint: '',
        apiKey: '',
        database: '',
        username: '',
        password: ''
      });
      
      toast.success('Data source connected successfully');
    } catch (error) {
      toast.error('Failed to connect data source');
    } finally {
      setIsConnecting(false);
    }
  };

  const testConnection = async (sourceId: string) => {
    const source = dataSources.find(s => s.id === sourceId);
    if (!source) return;

    setDataSources(prev => prev.map(s => 
      s.id === sourceId ? { ...s, status: 'syncing' } : s
    ));

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setDataSources(prev => prev.map(s => 
        s.id === sourceId ? { 
          ...s, 
          status: 'connected',
          lastSync: new Date().toISOString(),
          recordCount: Math.floor(Math.random() * 10000)
        } : s
      ));
      
      toast.success(`Connection to ${source.name} successful`);
    } catch (error) {
      setDataSources(prev => prev.map(s => 
        s.id === sourceId ? { ...s, status: 'error' } : s
      ));
      toast.error('Connection test failed');
    }
  };

  const startSeedingJob = async (sourceId: string) => {
    const source = dataSources.find(s => s.id === sourceId);
    if (!source) return;

    const newJob: SeedingJob = {
      id: Date.now().toString(),
      name: `${source.name} Sync`,
      dataSource: source.name,
      targetTables: source.tables,
      status: 'running',
      progress: 0,
      recordsProcessed: 0,
      totalRecords: source.recordCount,
      startedAt: new Date().toISOString(),
      completedAt: null,
      errors: []
    };

    setSeedingJobs(prev => [newJob, ...prev]);
    toast.success(`Started seeding job for ${source.name}`);

    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setSeedingJobs(prev => prev.map(job => {
        if (job.id === newJob.id && job.status === 'running') {
          const newProgress = Math.min(job.progress + Math.random() * 15, 100);
          const newRecordsProcessed = Math.floor((newProgress / 100) * job.totalRecords);
          
          if (newProgress >= 100) {
            clearInterval(progressInterval);
            return {
              ...job,
              progress: 100,
              recordsProcessed: job.totalRecords,
              status: 'completed',
              completedAt: new Date().toISOString()
            };
          }
          
          return {
            ...job,
            progress: newProgress,
            recordsProcessed: newRecordsProcessed
          };
        }
        return job;
      }));
    }, 1000);
  };

  const toggleAutoSync = (sourceId: string) => {
    setDataSources(prev => prev.map(source => 
      source.id === sourceId 
        ? { ...source, autoSync: !source.autoSync }
        : source
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Database className="h-6 w-6 text-primary" />
            Data Seeding Manager
          </h2>
          <p className="text-muted-foreground">
            Connect and sync data from production systems for realistic testing
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import Schema
          </Button>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Export Config
          </Button>
        </div>
      </div>

      <Tabs defaultValue="sources" className="space-y-6">
        <TabsList>
          <TabsTrigger value="sources">Data Sources</TabsTrigger>
          <TabsTrigger value="jobs">Seeding Jobs</TabsTrigger>
          <TabsTrigger value="config">Configuration</TabsTrigger>
        </TabsList>

        <TabsContent value="sources" className="space-y-6">
          {/* Data Sources Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {dataSources.filter(s => s.status === 'connected').length}
                </div>
                <p className="text-sm text-muted-foreground">Connected</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {dataSources.filter(s => s.status === 'disconnected').length}
                </div>
                <p className="text-sm text-muted-foreground">Disconnected</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-red-600">
                  {dataSources.filter(s => s.status === 'error').length}
                </div>
                <p className="text-sm text-muted-foreground">Errors</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold">
                  {dataSources.reduce((sum, s) => sum + s.recordCount, 0).toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">Total Records</p>
              </CardContent>
            </Card>
          </div>

          {/* Data Sources List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {dataSources.map(source => (
              <Card key={source.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(source.type)}
                      <CardTitle className="text-lg">{source.name}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(source.status)}
                      <Badge className={getStatusColor(source.status)}>
                        {source.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Records</p>
                      <p className="font-medium">{source.recordCount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Tables</p>
                      <p className="font-medium">{source.tables.length}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Last Sync</p>
                      <p className="font-medium">
                        {source.lastSync 
                          ? new Date(source.lastSync).toLocaleDateString()
                          : 'Never'
                        }
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Auto Sync</p>
                      <Switch
                        checked={source.autoSync}
                        onCheckedChange={() => toggleAutoSync(source.id)}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Available Tables</p>
                    <div className="flex flex-wrap gap-1">
                      {source.tables.map(table => (
                        <Badge key={table} variant="secondary" className="text-xs">
                          {table}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => testConnection(source.id)}
                      disabled={source.status === 'syncing'}
                    >
                      <RefreshCw className={`h-4 w-4 mr-2 ${source.status === 'syncing' ? 'animate-spin' : ''}`} />
                      Test
                    </Button>
                    <Button 
                      size="sm" 
                      onClick={() => startSeedingJob(source.id)}
                      disabled={source.status !== 'connected'}
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Sync Now
                    </Button>
                    <Button size="sm" variant="outline">
                      <Settings className="h-4 w-4 mr-2" />
                      Config
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Add New Data Source */}
          <Card>
            <CardHeader>
              <CardTitle>Add New Data Source</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sourceName">Source Name</Label>
                  <Input
                    id="sourceName"
                    value={newSourceConfig.name}
                    onChange={(e) => setNewSourceConfig(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Production Database"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sourceType">Type</Label>
                  <select
                    id="sourceType"
                    value={newSourceConfig.type}
                    onChange={(e) => setNewSourceConfig(prev => ({ ...prev, type: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  >
                    <option value="api">REST API</option>
                    <option value="database">Database</option>
                    <option value="file">File Import</option>
                    <option value="service">External Service</option>
                  </select>
                </div>
              </div>

              {newSourceConfig.type === 'api' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="endpoint">API Endpoint</Label>
                    <Input
                      id="endpoint"
                      value={newSourceConfig.endpoint}
                      onChange={(e) => setNewSourceConfig(prev => ({ ...prev, endpoint: e.target.value }))}
                      placeholder="https://api.example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="apiKey">API Key</Label>
                    <Input
                      id="apiKey"
                      type="password"
                      value={newSourceConfig.apiKey}
                      onChange={(e) => setNewSourceConfig(prev => ({ ...prev, apiKey: e.target.value }))}
                      placeholder="sk-..."
                    />
                  </div>
                </div>
              )}

              {newSourceConfig.type === 'database' && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="database">Database</Label>
                    <Input
                      id="database"
                      value={newSourceConfig.database}
                      onChange={(e) => setNewSourceConfig(prev => ({ ...prev, database: e.target.value }))}
                      placeholder="production_db"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      value={newSourceConfig.username}
                      onChange={(e) => setNewSourceConfig(prev => ({ ...prev, username: e.target.value }))}
                      placeholder="read_only_user"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={newSourceConfig.password}
                      onChange={(e) => setNewSourceConfig(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              )}

              <Button onClick={connectDataSource} disabled={isConnecting} className="w-full">
                {isConnecting ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Database className="h-4 w-4 mr-2" />
                    Connect Data Source
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="jobs" className="space-y-6">
          {/* Seeding Jobs */}
          <div className="space-y-4">
            {seedingJobs.map(job => (
              <Card key={job.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{job.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {job.dataSource} → {job.targetTables.join(', ')}
                      </p>
                    </div>
                    <Badge className={getStatusColor(job.status)}>
                      {job.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{Math.round(job.progress)}%</span>
                    </div>
                    <Progress value={job.progress} className="h-2" />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{job.recordsProcessed.toLocaleString()} / {job.totalRecords.toLocaleString()} records</span>
                      {job.startedAt && (
                        <span>
                          Started: {new Date(job.startedAt).toLocaleTimeString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {job.errors.length > 0 && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                      <h4 className="text-sm font-medium text-red-800 mb-2">Errors:</h4>
                      <ul className="text-sm text-red-700 space-y-1">
                        {job.errors.map((error, index) => (
                          <li key={index}>• {error}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Tables</p>
                      <p className="font-medium">{job.targetTables.length}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Duration</p>
                      <p className="font-medium">
                        {job.startedAt && job.completedAt
                          ? `${Math.round((new Date(job.completedAt).getTime() - new Date(job.startedAt).getTime()) / 60000)}m`
                          : job.startedAt
                          ? `${Math.round((Date.now() - new Date(job.startedAt).getTime()) / 60000)}m`
                          : '-'
                        }
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <p className="font-medium capitalize">{job.status}</p>
                    </div>
                  </div>

                  {job.status === 'running' && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Pause className="h-4 w-4 mr-2" />
                        Pause
                      </Button>
                      <Button size="sm" variant="destructive">
                        Cancel
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="config" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Global Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maxConcurrentJobs">Max Concurrent Jobs</Label>
                  <Input
                    id="maxConcurrentJobs"
                    type="number"
                    defaultValue="3"
                    placeholder="3"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="retryAttempts">Retry Attempts</Label>
                  <Input
                    id="retryAttempts"
                    type="number"
                    defaultValue="3"
                    placeholder="3"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="dataRetention">Data Retention (days)</Label>
                <Input
                  id="dataRetention"
                  type="number"
                  defaultValue="30"
                  placeholder="30"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="enableAuditLog">Enable Audit Logging</Label>
                  <p className="text-sm text-muted-foreground">Track all data seeding operations</p>
                </div>
                <Switch id="enableAuditLog" defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="encryptData">Encrypt Sensitive Data</Label>
                  <p className="text-sm text-muted-foreground">Automatically encrypt PII during seeding</p>
                </div>
                <Switch id="encryptData" defaultChecked />
              </div>

              <Button className="w-full">
                <Settings className="h-4 w-4 mr-2" />
                Save Configuration
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DataSeedingManager;