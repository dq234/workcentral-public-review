import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  FileText, 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Download, 
  Save, 
  Play,
  Filter,
  Calendar,
  Users,
  DollarSign,
  Activity,
  Mail,
  Clock
} from 'lucide-react';
import { toast } from 'sonner';

interface ReportField {
  id: string;
  name: string;
  type: 'metric' | 'dimension' | 'filter';
  dataType: 'string' | 'number' | 'date' | 'boolean';
  source: string;
  description: string;
}

interface ReportConfig {
  id?: string;
  name: string;
  description: string;
  visualizationType: 'table' | 'bar' | 'line' | 'pie' | 'metric';
  metrics: string[];
  dimensions: string[];
  filters: Record<string, any>;
  groupBy: string[];
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  dateRange: {
    from: string;
    to: string;
    preset?: string;
  };
  schedule: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string;
    recipients: string[];
  };
  format: 'pdf' | 'csv' | 'excel' | 'json';
}

const CustomReportBuilder: React.FC = () => {
  const [config, setConfig] = useState<ReportConfig>({
    name: '',
    description: '',
    visualizationType: 'table',
    metrics: [],
    dimensions: [],
    filters: {},
    groupBy: [],
    sortBy: '',
    sortOrder: 'desc',
    dateRange: {
      from: '',
      to: '',
      preset: '30d'
    },
    schedule: {
      enabled: false,
      frequency: 'weekly',
      time: '09:00',
      recipients: []
    },
    format: 'pdf'
  });

  const [activeTab, setActiveTab] = useState('fields');
  const [savedReports, setSavedReports] = useState<ReportConfig[]>([]);
  const [previewData, setPreviewData] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Available fields for report building
  const availableFields: ReportField[] = [
    {
      id: 'revenue',
      name: 'Revenue',
      type: 'metric',
      dataType: 'number',
      source: 'finance',
      description: 'Total revenue amount'
    },
    {
      id: 'user_count',
      name: 'User Count',
      type: 'metric',
      dataType: 'number',
      source: 'users',
      description: 'Number of active users'
    },
    {
      id: 'conversion_rate',
      name: 'Conversion Rate',
      type: 'metric',
      dataType: 'number',
      source: 'analytics',
      description: 'Percentage of users who convert'
    },
    {
      id: 'date',
      name: 'Date',
      type: 'dimension',
      dataType: 'date',
      source: 'system',
      description: 'Date dimension for time-based analysis'
    },
    {
      id: 'department',
      name: 'Department',
      type: 'dimension',
      dataType: 'string',
      source: 'hr',
      description: 'Organizational department'
    },
    {
      id: 'product_category',
      name: 'Product Category',
      type: 'dimension',
      dataType: 'string',
      source: 'products',
      description: 'Product category classification'
    },
    {
      id: 'user_type',
      name: 'User Type',
      type: 'filter',
      dataType: 'string',
      source: 'users',
      description: 'Filter by user type (trial, premium, enterprise)'
    },
    {
      id: 'status',
      name: 'Status',
      type: 'filter',
      dataType: 'string',
      source: 'system',
      description: 'Filter by record status'
    }
  ];

  const visualizationTypes = [
    { value: 'table', label: 'Data Table', icon: FileText },
    { value: 'bar', label: 'Bar Chart', icon: BarChart3 },
    { value: 'line', label: 'Line Chart', icon: TrendingUp },
    { value: 'pie', label: 'Pie Chart', icon: PieChart },
    { value: 'metric', label: 'Key Metrics', icon: Activity }
  ];

  const datePresets = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
    { value: '1y', label: 'Last year' },
    { value: 'custom', label: 'Custom range' }
  ];

  const handleFieldSelect = (fieldId: string, fieldType: 'metrics' | 'dimensions') => {
    setConfig(prev => ({
      ...prev,
      [fieldType]: prev[fieldType].includes(fieldId)
        ? prev[fieldType].filter(id => id !== fieldId)
        : [...prev[fieldType], fieldId]
    }));
  };

  const generatePreview = async () => {
    if (!config.metrics.length && !config.dimensions.length) {
      toast.error('Please select at least one metric or dimension');
      return;
    }

    setIsGenerating(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Preview shows empty state until real data source is connected
      const previewData = {
        columns: [...config.metrics, ...config.dimensions],
        rows: [],
        summary: {
          totalRows: 0,
          generatedAt: new Date().toISOString()
        }
      };
      
      setPreviewData(previewData);
      toast.success('Preview generated successfully');
    } catch (error) {
      toast.error('Failed to generate preview');
    } finally {
      setIsGenerating(false);
    }
  };

  const saveReport = () => {
    if (!config.name.trim()) {
      toast.error('Please enter a report name');
      return;
    }

    const reportWithId = {
      ...config,
      id: Date.now().toString()
    };

    setSavedReports(prev => [...prev, reportWithId]);
    toast.success('Report saved successfully');
  };

  const exportReport = async (format: string) => {
    setIsGenerating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success(`Report exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Export failed');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            Custom Report Builder
          </h2>
          <p className="text-muted-foreground">
            Create custom reports with drag-and-drop simplicity
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={generatePreview} disabled={isGenerating}>
            <Play className="h-4 w-4 mr-2" />
            {isGenerating ? 'Generating...' : 'Preview'}
          </Button>
          <Button onClick={saveReport}>
            <Save className="h-4 w-4 mr-2" />
            Save Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Report Configuration */}
        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="fields">Fields</TabsTrigger>
              <TabsTrigger value="visualization">Visualization</TabsTrigger>
              <TabsTrigger value="filters">Filters</TabsTrigger>
              <TabsTrigger value="scheduling">Scheduling</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>

            <TabsContent value="fields" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Report Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="reportName">Report Name</Label>
                      <Input
                        id="reportName"
                        value={config.name}
                        onChange={(e) => setConfig(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter report name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reportFormat">Export Format</Label>
                      <Select value={config.format} onValueChange={(value: any) => setConfig(prev => ({ ...prev, format: value }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pdf">PDF</SelectItem>
                          <SelectItem value="csv">CSV</SelectItem>
                          <SelectItem value="excel">Excel</SelectItem>
                          <SelectItem value="json">JSON</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reportDescription">Description</Label>
                    <Textarea
                      id="reportDescription"
                      value={config.description}
                      onChange={(e) => setConfig(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe what this report shows"
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {availableFields.filter(f => f.type === 'metric').map(field => (
                        <div key={field.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={field.id}
                            checked={config.metrics.includes(field.id)}
                            onCheckedChange={() => handleFieldSelect(field.id, 'metrics')}
                          />
                          <div className="flex-1">
                            <Label htmlFor={field.id} className="text-sm font-medium">{field.name}</Label>
                            <p className="text-xs text-muted-foreground">{field.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      Dimensions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {availableFields.filter(f => f.type === 'dimension').map(field => (
                        <div key={field.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={field.id}
                            checked={config.dimensions.includes(field.id)}
                            onCheckedChange={() => handleFieldSelect(field.id, 'dimensions')}
                          />
                          <div className="flex-1">
                            <Label htmlFor={field.id} className="text-sm font-medium">{field.name}</Label>
                            <p className="text-xs text-muted-foreground">{field.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="visualization" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Visualization Type</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {visualizationTypes.map(type => (
                      <div
                        key={type.value}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          config.visualizationType === type.value
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setConfig(prev => ({ ...prev, visualizationType: type.value as any }))}
                      >
                        <type.icon className="h-8 w-8 mx-auto mb-2 text-primary" />
                        <p className="text-center text-sm font-medium">{type.label}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="filters" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Date Range</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Select 
                    value={config.dateRange.preset} 
                    onValueChange={(value) => setConfig(prev => ({ 
                      ...prev, 
                      dateRange: { ...prev.dateRange, preset: value }
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {datePresets.map(preset => (
                        <SelectItem key={preset.value} value={preset.value}>
                          {preset.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  {config.dateRange.preset === 'custom' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>From Date</Label>
                        <Input
                          type="date"
                          value={config.dateRange.from}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            dateRange: { ...prev.dateRange, from: e.target.value }
                          }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>To Date</Label>
                        <Input
                          type="date"
                          value={config.dateRange.to}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            dateRange: { ...prev.dateRange, to: e.target.value }
                          }))}
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="scheduling" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Automated Scheduling
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="scheduleEnabled">Enable Scheduling</Label>
                      <p className="text-sm text-muted-foreground">Automatically generate and send this report</p>
                    </div>
                    <Switch
                      id="scheduleEnabled"
                      checked={config.schedule.enabled}
                      onCheckedChange={(checked) => setConfig(prev => ({
                        ...prev,
                        schedule: { ...prev.schedule, enabled: checked }
                      }))}
                    />
                  </div>

                  {config.schedule.enabled && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Frequency</Label>
                          <Select 
                            value={config.schedule.frequency} 
                            onValueChange={(value: any) => setConfig(prev => ({
                              ...prev,
                              schedule: { ...prev.schedule, frequency: value }
                            }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                              <SelectItem value="monthly">Monthly</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Time</Label>
                          <Input
                            type="time"
                            value={config.schedule.time}
                            onChange={(e) => setConfig(prev => ({
                              ...prev,
                              schedule: { ...prev.schedule, time: e.target.value }
                            }))}
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Recipients (comma-separated emails)</Label>
                        <Textarea
                          placeholder="user@example.com, manager@example.com"
                          value={config.schedule.recipients.join(', ')}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            schedule: { 
                              ...prev.schedule, 
                              recipients: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                            }
                          }))}
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="preview" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Report Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  {previewData ? (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium">{config.name || 'Untitled Report'}</h4>
                          <p className="text-sm text-muted-foreground">
                            Generated: {new Date(previewData.summary.generatedAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => exportReport('pdf')}>
                            <Download className="h-4 w-4 mr-2" />
                            Export PDF
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => exportReport('csv')}>
                            <Download className="h-4 w-4 mr-2" />
                            Export CSV
                          </Button>
                        </div>
                      </div>
                      
                      {/* Preview Table */}
                      <div className="border rounded-lg overflow-hidden">
                        <table className="w-full">
                          <thead className="bg-muted/50">
                            <tr>
                              {previewData.columns.map((column: string) => (
                                <th key={column} className="text-left p-3 font-medium">
                                  {availableFields.find(f => f.id === column)?.name || column}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {previewData.rows.map((row: any, index: number) => (
                              <tr key={index} className="border-t">
                                {previewData.columns.map((column: string) => (
                                  <td key={column} className="p-3">
                                    {typeof row[column] === 'number' 
                                      ? row[column].toLocaleString()
                                      : row[column]
                                    }
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No preview available</p>
                      <p className="text-sm text-muted-foreground">Configure your report and click "Preview" to see results</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Saved Reports */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Saved Reports</CardTitle>
            </CardHeader>
            <CardContent>
              {savedReports.length > 0 ? (
                <div className="space-y-3">
                  {savedReports.map(report => (
                    <div key={report.id} className="p-3 border rounded-lg">
                      <h4 className="font-medium text-sm">{report.name}</h4>
                      <p className="text-xs text-muted-foreground mb-2">{report.description}</p>
                      <div className="flex gap-1 mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {report.visualizationType}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {report.format}
                        </Badge>
                      </div>
                      <Button size="sm" variant="outline" className="w-full">
                        Load Report
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No saved reports yet
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Users className="h-4 w-4 mr-2" />
                User Analytics
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <DollarSign className="h-4 w-4 mr-2" />
                Revenue Report
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Activity className="h-4 w-4 mr-2" />
                Performance Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CustomReportBuilder;