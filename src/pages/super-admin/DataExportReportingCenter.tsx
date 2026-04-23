import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Download, 
  FileSpreadsheet, 
  FileText, 
  BarChart3, 
  Calendar as CalendarIcon,
  Clock,
  Filter,
  Settings,
  Plus,
  Play,
  Pause,
  Eye,
  Trash2,
  RefreshCw,
  Share,
  Mail
} from 'lucide-react';
import { format } from 'date-fns';

const DataExportReportingCenter: React.FC = () => {
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    to: new Date()
  });

  // Report templates (configuration, not mock data)
  const reportTemplates = [
    {
      id: 'user-activity',
      name: 'User Activity Report',
      description: 'Comprehensive user engagement and activity metrics',
      category: 'Analytics',
      format: 'xlsx',
    },
    {
      id: 'financial-summary',
      name: 'Financial Summary',
      description: 'Revenue, expenses, and financial KPIs',
      category: 'Finance',
      format: 'pdf',
    },
    {
      id: 'security-audit',
      name: 'Security Audit Log',
      description: 'Security events and audit trail',
      category: 'Security',
      format: 'csv',
    },
    {
      id: 'performance-metrics',
      name: 'Performance Metrics',
      description: 'System performance and infrastructure metrics',
      category: 'Performance',
      format: 'json',
    }
  ];

  const dataSourcesConfig = [
    {
      id: 'users',
      name: 'User Data',
      description: 'User profiles, activity, and engagement',
      tables: ['profiles', 'user_sessions', 'activity_logs'],
      enabled: true,
    },
    {
      id: 'financial',
      name: 'Financial Data',
      description: 'Revenue, transactions, and billing',
      tables: ['billing_plans', 'user_subscriptions', 'payments'],
      enabled: true,
    },
    {
      id: 'analytics',
      name: 'Analytics Data',
      description: 'Event tracking and analytics',
      tables: ['analytics_events', 'performance_metrics'],
      enabled: true,
    },
    {
      id: 'security',
      name: 'Security Data',
      description: 'Audit logs and security events',
      tables: ['audit_logs', 'security_events'],
      enabled: false,
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'processing': return 'secondary';
      case 'failed': return 'destructive';
      default: return 'outline';
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'xlsx': return <FileSpreadsheet className="h-4 w-4" />;
      case 'csv': return <FileSpreadsheet className="h-4 w-4" />;
      case 'pdf': return <FileText className="h-4 w-4" />;
      case 'json': return <FileText className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Enhanced Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-primary/20 via-primary/10 to-background border-b">
        <div className="absolute inset-0 bg-grid-white/10 bg-grid-16 [mask-image:radial-gradient(white,transparent_85%)]" />
        <div className="relative p-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text">
                    Data Export & Reporting Center
                  </h1>
                  <p className="text-muted-foreground">
                    Custom report builder, scheduled exports, data visualization, and export management
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="flex items-center gap-2 px-3 py-2">
                <Download className="h-4 w-4 text-green-500" />
                <span className="font-medium">142 Exports Today</span>
              </Badge>
              <Badge variant="secondary" className="px-3 py-2">
                <Clock className="h-4 w-4 mr-2" />
                3 Scheduled
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">Total Reports</p>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">24</p>
                  <p className="text-xs text-blue-600/70 dark:text-blue-400/70">18 active</p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/40 rounded-full">
                  <BarChart3 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 dark:text-green-400 text-sm font-medium">Exports Today</p>
                  <p className="text-2xl font-bold text-green-700 dark:text-green-300">142</p>
                  <p className="text-xs text-green-600/70 dark:text-green-400/70">+23% vs yesterday</p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900/40 rounded-full">
                  <Download className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/20 dark:to-orange-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 dark:text-orange-400 text-sm font-medium">Scheduled</p>
                  <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">3</p>
                  <p className="text-xs text-orange-600/70 dark:text-orange-400/70">Next in 2h</p>
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-900/40 rounded-full">
                  <Clock className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 dark:text-purple-400 text-sm font-medium">Data Sources</p>
                  <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">8</p>
                  <p className="text-xs text-purple-600/70 dark:text-purple-400/70">All connected</p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900/40 rounded-full">
                  <Settings className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Categorized Navigation */}
        <Tabs defaultValue="quick-export" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 p-1 bg-muted rounded-lg">
            <TabsTrigger value="quick-export" className="flex items-center gap-2 data-[state=active]:bg-background">
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Quick Export</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2 data-[state=active]:bg-background">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Reports</span>
            </TabsTrigger>
            <TabsTrigger value="scheduled" className="flex items-center gap-2 data-[state=active]:bg-background">
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">Scheduled</span>
            </TabsTrigger>
            <TabsTrigger value="builder" className="flex items-center gap-2 data-[state=active]:bg-background">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Builder</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2 data-[state=active]:bg-background">
              <RefreshCw className="h-4 w-4" />
              <span className="hidden sm:inline">History</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2 data-[state=active]:bg-background">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

        <TabsContent value="quick-export" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Data Export</CardTitle>
              <CardDescription>Export data instantly with customizable filters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Data Source</Label>
                  <Select defaultValue="users">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="users">User Data</SelectItem>
                      <SelectItem value="financial">Financial Data</SelectItem>
                      <SelectItem value="analytics">Analytics Data</SelectItem>
                      <SelectItem value="security">Security Data</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Export Format</Label>
                  <Select defaultValue="xlsx">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="xlsx">Excel (.xlsx)</SelectItem>
                      <SelectItem value="csv">CSV (.csv)</SelectItem>
                      <SelectItem value="pdf">PDF (.pdf)</SelectItem>
                      <SelectItem value="json">JSON (.json)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Date Range</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateRange.from && dateRange.to
                          ? `${format(dateRange.from, "MMM dd")} - ${format(dateRange.to, "MMM dd")}`
                          : "Select date range"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="range"
                        selected={{
                          from: dateRange.from,
                          to: dateRange.to
                        }}
                        onSelect={(range) => {
                          if (range?.from && range?.to) {
                            setDateRange({ from: range.from, to: range.to });
                          }
                        }}
                        numberOfMonths={2}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Additional Filters</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="active-users" />
                    <Label htmlFor="active-users">Active users only</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="include-metadata" />
                    <Label htmlFor="include-metadata">Include metadata</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="exclude-pii" />
                    <Label htmlFor="exclude-pii">Exclude PII data</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="compress-output" />
                    <Label htmlFor="compress-output">Compress output</Label>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Export Now
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Preview Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Predefined Reports</h3>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Report
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reportTemplates.map((report) => (
              <Card key={report.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getFormatIcon(report.format)}
                      <div>
                        <CardTitle className="text-base">{report.name}</CardTitle>
                        <CardDescription>{report.description}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Category:</span>
                      <Badge variant="outline">{report.category}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Format:</span>
                      <span className="uppercase">{report.format}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Play className="h-4 w-4 mr-2" />
                      Generate Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="scheduled" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Scheduled Exports</h3>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Schedule Export
            </Button>
          </div>
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No scheduled exports configured yet. Create one to automate your data exports.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="builder" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Custom Report Builder</CardTitle>
              <CardDescription>Build custom reports with advanced filtering and visualization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Report Name</Label>
                    <Input placeholder="Enter report name" />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea placeholder="Report description" />
                  </div>
                  <div className="space-y-2">
                    <Label>Data Sources</Label>
                    <div className="space-y-2">
                      {dataSourcesConfig.map((source) => (
                        <div key={source.id} className="flex items-center space-x-2">
                          <Checkbox id={source.id} checked={source.enabled} />
                          <Label htmlFor={source.id} className="flex-1">
                            <div>
                              <p className="font-medium">{source.name}</p>
                              <p className="text-xs text-muted-foreground">{source.description}</p>
                            </div>
                          </Label>
                          <Badge variant="outline">{source.tables.length} tables</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Output Format</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="xlsx">Excel Workbook</SelectItem>
                        <SelectItem value="csv">CSV File</SelectItem>
                        <SelectItem value="pdf">PDF Report</SelectItem>
                        <SelectItem value="json">JSON Data</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Schedule</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select schedule" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manual Only</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Email Recipients</Label>
                    <Textarea placeholder="Enter email addresses (one per line)" />
                  </div>
                </div>
              </div>
              <div className="flex gap-4">
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Create Report
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Preview
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Export History</CardTitle>
              <CardDescription>Track all export activities and download previous reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <RefreshCw className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No export history available yet. Generate a report to see it here.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Export Settings</CardTitle>
              <CardDescription>Configure global export and reporting settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Export Format</Label>
                  <Select defaultValue="xlsx">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="xlsx">Excel (.xlsx)</SelectItem>
                      <SelectItem value="csv">CSV (.csv)</SelectItem>
                      <SelectItem value="pdf">PDF (.pdf)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>File Retention Period</Label>
                  <Select defaultValue="30">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7 days</SelectItem>
                      <SelectItem value="30">30 days</SelectItem>
                      <SelectItem value="90">90 days</SelectItem>
                      <SelectItem value="365">1 year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch id="auto-cleanup" />
                  <Label htmlFor="auto-cleanup">Auto-cleanup old exports</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="compress-large" />
                  <Label htmlFor="compress-large">Compress large files automatically</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="email-notifications" />
                  <Label htmlFor="email-notifications">Send email notifications on completion</Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default DataExportReportingCenter;