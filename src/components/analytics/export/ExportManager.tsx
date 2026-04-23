import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { 
  Download, 
  FileText, 
  Table, 
  FileSpreadsheet, 
  Loader2, 
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

interface ExportJob {
  id: string;
  name: string;
  type: 'pdf' | 'excel' | 'csv' | 'json';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  downloadUrl?: string;
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
}

interface ExportManagerProps {
  onExport?: (config: ExportConfig) => Promise<ExportJob>;
}

interface ExportConfig {
  name: string;
  type: 'pdf' | 'excel' | 'csv' | 'json';
  dateRange: string;
  includeCharts: boolean;
  includeRawData: boolean;
  includePredictions: boolean;
  sections: string[];
}

export const ExportManager: React.FC<ExportManagerProps> = ({ onExport }) => {
  const [exportJobs, setExportJobs] = useState<ExportJob[]>([
    {
      id: '1',
      name: 'Weekly Analytics Report',
      type: 'pdf',
      status: 'completed',
      progress: 100,
      downloadUrl: '/downloads/weekly-report.pdf',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      completedAt: new Date(Date.now() - 3000000).toISOString(),
    },
    {
      id: '2',
      name: 'User Behavior Data Export',
      type: 'excel',
      status: 'processing',
      progress: 65,
      createdAt: new Date(Date.now() - 600000).toISOString(),
    },
    {
      id: '3',
      name: 'Performance Metrics CSV',
      type: 'csv',
      status: 'failed',
      progress: 0,
      createdAt: new Date(Date.now() - 1800000).toISOString(),
      errorMessage: 'Insufficient data for selected date range',
    },
  ]);

  const [exportConfig, setExportConfig] = useState<ExportConfig>({
    name: '',
    type: 'pdf',
    dateRange: 'last_30_days',
    includeCharts: true,
    includeRawData: false,
    includePredictions: false,
    sections: ['overview', 'users', 'performance'],
  });

  const { toast } = useToast();

  const handleExport = useCallback(async () => {
    if (!exportConfig.name.trim()) {
      toast({
        title: "Export Name Required",
        description: "Please provide a name for your export.",
        variant: "destructive",
      });
      return;
    }

    try {
      const newJob: ExportJob = {
        id: `export_${Date.now()}`,
        name: exportConfig.name,
        type: exportConfig.type,
        status: 'processing',
        progress: 0,
        createdAt: new Date().toISOString(),
      };

      setExportJobs(prev => [newJob, ...prev]);

      // Simulate export progress
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress >= 100) {
          progress = 100;
          clearInterval(progressInterval);
          
          setExportJobs(prev => prev.map(job => 
            job.id === newJob.id 
              ? { 
                  ...job, 
                  status: 'completed', 
                  progress: 100, 
                  completedAt: new Date().toISOString(),
                  downloadUrl: `/downloads/${job.name.toLowerCase().replace(/\s+/g, '-')}.${job.type}`
                }
              : job
          ));

          toast({
            title: "Export Completed",
            description: `${exportConfig.name} has been exported successfully.`,
          });
        } else {
          setExportJobs(prev => prev.map(job => 
            job.id === newJob.id ? { ...job, progress } : job
          ));
        }
      }, 500);

      toast({
        title: "Export Started",
        description: `${exportConfig.name} export has been queued.`,
      });

      // Reset form
      setExportConfig(prev => ({ ...prev, name: '' }));

    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to start export. Please try again.",
        variant: "destructive",
      });
    }
  }, [exportConfig, toast]);

  const handleDownload = useCallback((job: ExportJob) => {
    if (job.downloadUrl) {
      // Simulate download
      toast({
        title: "Download Started",
        description: `Downloading ${job.name}...`,
      });
    }
  }, [toast]);

  const getStatusIcon = (status: ExportJob['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'processing':
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getTypeIcon = (type: ExportJob['type']) => {
    switch (type) {
      case 'pdf':
        return <FileText className="h-4 w-4" />;
      case 'excel':
        return <FileSpreadsheet className="h-4 w-4" />;
      case 'csv':
        return <Table className="h-4 w-4" />;
      case 'json':
        return <FileText className="h-4 w-4" />;
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Export Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Create New Export
          </CardTitle>
          <CardDescription>
            Configure and generate analytics reports in various formats
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="export-name">Export Name</Label>
              <Input
                id="export-name"
                placeholder="My Analytics Report"
                value={exportConfig.name}
                onChange={(e) => setExportConfig(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="export-type">Format</Label>
              <Select 
                value={exportConfig.type} 
                onValueChange={(value: any) => setExportConfig(prev => ({ ...prev, type: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF Report</SelectItem>
                  <SelectItem value="excel">Excel Workbook</SelectItem>
                  <SelectItem value="csv">CSV Data</SelectItem>
                  <SelectItem value="json">JSON Data</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="date-range">Date Range</Label>
              <Select 
                value={exportConfig.dateRange} 
                onValueChange={(value) => setExportConfig(prev => ({ ...prev, dateRange: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last_7_days">Last 7 Days</SelectItem>
                  <SelectItem value="last_30_days">Last 30 Days</SelectItem>
                  <SelectItem value="last_90_days">Last 90 Days</SelectItem>
                  <SelectItem value="last_year">Last Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <Label>Include in Export</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-charts"
                  checked={exportConfig.includeCharts}
                  onCheckedChange={(checked) => 
                    setExportConfig(prev => ({ ...prev, includeCharts: !!checked }))
                  }
                />
                <Label htmlFor="include-charts">Charts & Visualizations</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-raw-data"
                  checked={exportConfig.includeRawData}
                  onCheckedChange={(checked) => 
                    setExportConfig(prev => ({ ...prev, includeRawData: !!checked }))
                  }
                />
                <Label htmlFor="include-raw-data">Raw Data Tables</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-predictions"
                  checked={exportConfig.includePredictions}
                  onCheckedChange={(checked) => 
                    setExportConfig(prev => ({ ...prev, includePredictions: !!checked }))
                  }
                />
                <Label htmlFor="include-predictions">AI Predictions</Label>
              </div>
            </div>
          </div>

          <Button onClick={handleExport} className="w-full md:w-auto">
            <Download className="h-4 w-4 mr-2" />
            Start Export
          </Button>
        </CardContent>
      </Card>

      {/* Export History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Export History
          </CardTitle>
          <CardDescription>
            Track and download your recent exports
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {exportJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(job.status)}
                    {getTypeIcon(job.type)}
                  </div>
                  
                  <div className="space-y-1">
                    <p className="font-medium">{job.name}</p>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span>Created: {formatTime(job.createdAt)}</span>
                      {job.completedAt && (
                        <span>Completed: {formatTime(job.completedAt)}</span>
                      )}
                    </div>
                    
                    {job.status === 'processing' && (
                      <div className="w-32">
                        <Progress value={job.progress} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-1">
                          {Math.round(job.progress)}% complete
                        </p>
                      </div>
                    )}
                    
                    {job.status === 'failed' && job.errorMessage && (
                      <div className="flex items-center space-x-1 text-red-500">
                        <AlertCircle className="h-3 w-3" />
                        <span className="text-xs">{job.errorMessage}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Badge variant={
                    job.status === 'completed' ? 'default' :
                    job.status === 'processing' ? 'secondary' :
                    job.status === 'failed' ? 'destructive' : 'outline'
                  }>
                    {job.status}
                  </Badge>
                  
                  {job.status === 'completed' && job.downloadUrl && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(job)}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};