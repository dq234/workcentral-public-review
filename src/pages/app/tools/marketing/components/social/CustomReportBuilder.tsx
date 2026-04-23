import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  BarChart3, 
  Download, 
  Eye, 
  Calendar, 
  Settings, 
  Plus,
  Filter,
  Trash2,
  Edit,
  Share,
  Clock,
  FileText,
  Mail,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface MetricCategory {
  category: string;
  metrics: Metric[];
}

interface Metric {
  id: string;
  name: string;
  description: string;
  type: 'number' | 'percentage' | 'currency' | 'time';
  selected: boolean;
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  metrics: string[];
  filters: any[];
  schedule?: string;
  recipients?: string[];
  format: 'pdf' | 'excel' | 'csv';
  lastGenerated?: string;
  isActive: boolean;
}

interface Filter {
  id: string;
  field: string;
  operator: string;
  value: string;
  label: string;
}

const CustomReportBuilder: React.FC = () => {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [reportName, setReportName] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [dateRange, setDateRange] = useState('30d');
  const [filters, setFilters] = useState<Filter[]>([]);
  const [reportFormat, setReportFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf');
  const [schedule, setSchedule] = useState('');
  const [recipients, setRecipients] = useState<string[]>([]);

  const [savedReports, setSavedReports] = useState<ReportTemplate[]>([
    {
      id: '1',
      name: 'Weekly Performance Report',
      description: 'Comprehensive weekly social media performance overview',
      metrics: ['impressions', 'engagement_rate', 'followers', 'clicks', 'conversions'],
      filters: [],
      schedule: 'weekly',
      recipients: ['team@company.com'],
      format: 'pdf',
      lastGenerated: '2 days ago',
      isActive: true
    },
    {
      id: '2',
      name: 'Monthly ROI Analysis',
      description: 'Detailed ROI and conversion tracking report',
      metrics: ['spend', 'revenue', 'roi', 'cpa', 'roas', 'conversions'],
      filters: [],
      schedule: 'monthly',
      recipients: ['management@company.com', 'finance@company.com'],
      format: 'excel',
      lastGenerated: '1 week ago',
      isActive: true
    }
  ]);

  const metricCategories: MetricCategory[] = [
    {
      category: 'Engagement',
      metrics: [
        { id: 'impressions', name: 'Impressions', description: 'Total number of times content was displayed', type: 'number', selected: false },
        { id: 'reach', name: 'Reach', description: 'Unique users who saw content', type: 'number', selected: false },
        { id: 'engagement_rate', name: 'Engagement Rate', description: 'Percentage of engaged users', type: 'percentage', selected: false },
        { id: 'likes', name: 'Likes', description: 'Total likes across all posts', type: 'number', selected: false },
        { id: 'comments', name: 'Comments', description: 'Total comments received', type: 'number', selected: false },
        { id: 'shares', name: 'Shares', description: 'Total shares and reposts', type: 'number', selected: false },
        { id: 'saves', name: 'Saves', description: 'Total saves and bookmarks', type: 'number', selected: false }
      ]
    },
    {
      category: 'Audience',
      metrics: [
        { id: 'followers', name: 'Followers', description: 'Total follower count', type: 'number', selected: false },
        { id: 'follower_growth', name: 'Follower Growth', description: 'New followers gained', type: 'number', selected: false },
        { id: 'unfollows', name: 'Unfollows', description: 'Followers lost', type: 'number', selected: false },
        { id: 'audience_demographics', name: 'Demographics', description: 'Age, gender, location breakdown', type: 'number', selected: false },
        { id: 'top_locations', name: 'Top Locations', description: 'Geographic audience distribution', type: 'number', selected: false }
      ]
    },
    {
      category: 'Traffic & Conversions',
      metrics: [
        { id: 'clicks', name: 'Link Clicks', description: 'Clicks on links in posts', type: 'number', selected: false },
        { id: 'ctr', name: 'Click-Through Rate', description: 'Percentage of users who clicked', type: 'percentage', selected: false },
        { id: 'website_visits', name: 'Website Visits', description: 'Traffic driven to website', type: 'number', selected: false },
        { id: 'conversions', name: 'Conversions', description: 'Goal completions from social', type: 'number', selected: false },
        { id: 'conversion_rate', name: 'Conversion Rate', description: 'Percentage of visitors who converted', type: 'percentage', selected: false },
        { id: 'bounce_rate', name: 'Bounce Rate', description: 'Percentage of single-page visits', type: 'percentage', selected: false }
      ]
    },
    {
      category: 'Financial',
      metrics: [
        { id: 'spend', name: 'Ad Spend', description: 'Total advertising investment', type: 'currency', selected: false },
        { id: 'revenue', name: 'Revenue', description: 'Revenue attributed to social media', type: 'currency', selected: false },
        { id: 'roi', name: 'Return on Investment', description: 'ROI percentage', type: 'percentage', selected: false },
        { id: 'roas', name: 'Return on Ad Spend', description: 'Revenue per dollar spent', type: 'number', selected: false },
        { id: 'cpa', name: 'Cost per Acquisition', description: 'Average cost to acquire a customer', type: 'currency', selected: false },
        { id: 'cpc', name: 'Cost per Click', description: 'Average cost per click', type: 'currency', selected: false },
        { id: 'cpm', name: 'Cost per Mille', description: 'Cost per 1000 impressions', type: 'currency', selected: false }
      ]
    },
    {
      category: 'Content Performance',
      metrics: [
        { id: 'post_frequency', name: 'Post Frequency', description: 'Number of posts published', type: 'number', selected: false },
        { id: 'top_posts', name: 'Top Performing Posts', description: 'Highest engagement posts', type: 'number', selected: false },
        { id: 'content_types', name: 'Content Type Performance', description: 'Performance by content format', type: 'number', selected: false },
        { id: 'hashtag_performance', name: 'Hashtag Performance', description: 'Top performing hashtags', type: 'number', selected: false },
        { id: 'optimal_times', name: 'Optimal Posting Times', description: 'Best times for engagement', type: 'time', selected: false }
      ]
    },
    {
      category: 'Competitor Analysis',
      metrics: [
        { id: 'competitor_mentions', name: 'Competitor Mentions', description: 'Brand mentions vs competitors', type: 'number', selected: false },
        { id: 'share_of_voice', name: 'Share of Voice', description: 'Brand voice in industry conversations', type: 'percentage', selected: false },
        { id: 'competitor_engagement', name: 'Competitor Engagement', description: 'Engagement comparison', type: 'number', selected: false },
        { id: 'market_position', name: 'Market Position', description: 'Relative market positioning', type: 'number', selected: false }
      ]
    }
  ];

  const toggleMetric = (metricId: string) => {
    setSelectedMetrics(prev => 
      prev.includes(metricId) 
        ? prev.filter(id => id !== metricId)
        : [...prev, metricId]
    );
  };

  const addFilter = () => {
    const newFilter: Filter = {
      id: Date.now().toString(),
      field: 'platform',
      operator: 'equals',
      value: '',
      label: 'Platform equals'
    };
    setFilters([...filters, newFilter]);
  };

  const removeFilter = (filterId: string) => {
    setFilters(filters.filter(f => f.id !== filterId));
  };

  const saveReport = () => {
    if (!reportName || selectedMetrics.length === 0) {
      toast.error('Please provide a report name and select at least one metric');
      return;
    }

    const newReport: ReportTemplate = {
      id: Date.now().toString(),
      name: reportName,
      description: reportDescription,
      metrics: selectedMetrics,
      filters,
      format: reportFormat,
      schedule,
      recipients,
      isActive: true
    };

    setSavedReports([...savedReports, newReport]);
    
    // Reset form
    setReportName('');
    setReportDescription('');
    setSelectedMetrics([]);
    setFilters([]);
    
    toast.success('Report template saved successfully');
  };

  const generateReport = (reportId?: string) => {
    const report = reportId ? savedReports.find(r => r.id === reportId) : null;
    const metrics = report?.metrics || selectedMetrics;
    
    if (metrics.length === 0) {
      toast.error('No metrics selected for report generation');
      return;
    }

    // Simulate report generation
    toast.success(`Generating ${report?.name || 'custom'} report...`);
    
    // Update last generated time for saved reports
    if (reportId) {
      setSavedReports(prev => prev.map(r => 
        r.id === reportId ? { ...r, lastGenerated: 'Just now' } : r
      ));
    }
  };

  const toggleReportStatus = (reportId: string) => {
    setSavedReports(prev => prev.map(r => 
      r.id === reportId ? { ...r, isActive: !r.isActive } : r
    ));
  };

  const deleteReport = (reportId: string) => {
    setSavedReports(prev => prev.filter(r => r.id !== reportId));
    toast.success('Report template deleted');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Custom Report Builder</h2>
          <p className="text-muted-foreground">Create detailed reports with 50+ metrics and automated scheduling</p>
        </div>
        <Button onClick={() => generateReport()}>
          <BarChart3 className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      <Tabs defaultValue="builder" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="builder">Report Builder</TabsTrigger>
          <TabsTrigger value="templates">Saved Templates</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="builder" className="space-y-6">
          {/* Report Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Report Configuration</CardTitle>
              <CardDescription>Set up your custom report parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Report Name</label>
                  <Input
                    placeholder="e.g., Weekly Performance Report"
                    value={reportName}
                    onChange={(e) => setReportName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Date Range</label>
                  <Select value={dateRange} onValueChange={setDateRange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7d">Last 7 days</SelectItem>
                      <SelectItem value="30d">Last 30 days</SelectItem>
                      <SelectItem value="90d">Last 90 days</SelectItem>
                      <SelectItem value="1y">Last year</SelectItem>
                      <SelectItem value="custom">Custom range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Description</label>
                <Input
                  placeholder="Brief description of this report"
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Format</label>
                  <Select value={reportFormat} onValueChange={(v) => setReportFormat(v as any)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="excel">Excel</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Schedule (Optional)</label>
                  <Select value={schedule} onValueChange={setSchedule}>
                    <SelectTrigger>
                      <SelectValue placeholder="No schedule" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No schedule</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button variant="outline" onClick={saveReport} className="w-full">
                    <FileText className="h-4 w-4 mr-2" />
                    Save Template
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Metric Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Select Metrics ({selectedMetrics.length} selected)</CardTitle>
              <CardDescription>Choose the metrics to include in your report</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {metricCategories.map((category) => (
                  <div key={category.category} className="space-y-3">
                    <h4 className="font-semibold text-lg">{category.category}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {category.metrics.map((metric) => (
                        <div key={metric.id} className="flex items-start space-x-2 p-3 border rounded-lg hover:bg-muted/50">
                          <Checkbox
                            id={metric.id}
                            checked={selectedMetrics.includes(metric.id)}
                            onCheckedChange={() => toggleMetric(metric.id)}
                          />
                          <div className="flex-1">
                            <label htmlFor={metric.id} className="text-sm font-medium cursor-pointer">
                              {metric.name}
                            </label>
                            <p className="text-xs text-muted-foreground mt-1">
                              {metric.description}
                            </p>
                            <Badge variant="outline" className="mt-1 text-xs">
                              {metric.type}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Filters ({filters.length})</span>
                <Button variant="outline" size="sm" onClick={addFilter}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Filter
                </Button>
              </CardTitle>
              <CardDescription>Add filters to refine your report data</CardDescription>
            </CardHeader>
            <CardContent>
              {filters.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Filter className="h-12 w-12 mx-auto mb-4" />
                  <p>No filters added</p>
                  <p className="text-sm">Add filters to narrow down your report data</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filters.map((filter) => (
                    <div key={filter.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <Select value={filter.field} onValueChange={(v) => 
                        setFilters(prev => prev.map(f => f.id === filter.id ? {...f, field: v} : f))
                      }>
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="platform">Platform</SelectItem>
                          <SelectItem value="content_type">Content Type</SelectItem>
                          <SelectItem value="date">Date</SelectItem>
                          <SelectItem value="campaign">Campaign</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Select value={filter.operator} onValueChange={(v) => 
                        setFilters(prev => prev.map(f => f.id === filter.id ? {...f, operator: v} : f))
                      }>
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="equals">Equals</SelectItem>
                          <SelectItem value="contains">Contains</SelectItem>
                          <SelectItem value="greater">Greater</SelectItem>
                          <SelectItem value="less">Less</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Input
                        placeholder="Value"
                        value={filter.value}
                        onChange={(e) => 
                          setFilters(prev => prev.map(f => f.id === filter.id ? {...f, value: e.target.value} : f))
                        }
                        className="flex-1"
                      />
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeFilter(filter.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <div className="space-y-4">
            {savedReports.map((report) => (
              <Card key={report.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{report.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{report.description}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-1">
                          <BarChart3 className="h-4 w-4" />
                          {report.metrics.length} metrics
                        </span>
                        <span className="flex items-center gap-1">
                          <FileText className="h-4 w-4" />
                          {report.format.toUpperCase()}
                        </span>
                        {report.schedule && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {report.schedule}
                          </span>
                        )}
                        {report.lastGenerated && (
                          <span className="text-muted-foreground">
                            Last: {report.lastGenerated}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge variant={report.isActive ? 'default' : 'secondary'}>
                        {report.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => generateReport(report.id)}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Generate
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleReportStatus(report.id)}
                      >
                        {report.isActive ? 'Pause' : 'Activate'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteReport(report.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="scheduled" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Automated Report Schedule</CardTitle>
              <CardDescription>Manage your scheduled reports and email delivery</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {savedReports.filter(r => r.schedule && r.isActive).map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium">{report.name}</h4>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {report.schedule}
                        </span>
                        <span className="flex items-center gap-1">
                          <Mail className="h-4 w-4" />
                          {report.recipients?.length || 0} recipients
                        </span>
                        <span className="flex items-center gap-1">
                          <Zap className="h-4 w-4" />
                          Auto-generated
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        Active
                      </Badge>
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                
                {savedReports.filter(r => r.schedule && r.isActive).length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Calendar className="h-12 w-12 mx-auto mb-4" />
                    <p>No scheduled reports</p>
                    <p className="text-sm">Create a report template with a schedule to automate delivery</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CustomReportBuilder;