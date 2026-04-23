import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DocumentInsights } from "@/components/analytics/DocumentInsights";
import { UsageAnalytics } from "@/components/analytics/UsageAnalytics";
import { ComplianceReports } from "@/components/analytics/ComplianceReports";
import { FileText, BarChart3, Shield, Download, Calendar } from 'lucide-react';

const DocumentAnalyticsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState('last_30_days');
  const [exportFormat, setExportFormat] = useState('pdf');

  const handleExportAll = () => {
    // Export all analytics data
    console.log('Exporting all analytics data in', exportFormat, 'format for', dateRange);
  };

  const handleScheduleReport = () => {
    // Schedule automated report
    console.log('Scheduling automated report');
  };

  return (
    <>
      <Helmet>
        <title>Document Analytics & Reporting | WorkCentral</title>
        <meta name="description" content="Comprehensive document insights, usage analytics, and compliance reporting dashboard" />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Analytics & Reporting</h1>
                <p className="text-muted-foreground">
                  Document insights, usage analytics, and compliance reports
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last_7_days">Last 7 Days</SelectItem>
                  <SelectItem value="last_30_days">Last 30 Days</SelectItem>
                  <SelectItem value="last_90_days">Last 90 Days</SelectItem>
                  <SelectItem value="last_year">Last Year</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="xlsx">Excel</SelectItem>
                </SelectContent>
              </Select>
              
              <Button onClick={handleExportAll} className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export
              </Button>
              
              <Button variant="outline" onClick={handleScheduleReport} className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Schedule
              </Button>
            </div>
          </div>
          
          <div className="flex items-center gap-2 mt-4">
            <Badge variant="secondary" className="flex items-center gap-1">
              <BarChart3 className="h-3 w-3" />
              Real-time Data
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Shield className="h-3 w-3" />
              Compliance Ready
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Download className="h-3 w-3" />
              Export Ready
            </Badge>
          </div>
        </div>

        {/* Analytics Tabs */}
        <Tabs defaultValue="insights" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="insights" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Document Insights
            </TabsTrigger>
            <TabsTrigger value="usage" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Usage Analytics
            </TabsTrigger>
            <TabsTrigger value="compliance" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Compliance Reports
            </TabsTrigger>
          </TabsList>

          <TabsContent value="insights" className="space-y-6">
            <DocumentInsights dateRange={dateRange} />
          </TabsContent>

          <TabsContent value="usage" className="space-y-6">
            <UsageAnalytics dateRange={dateRange} />
          </TabsContent>

          <TabsContent value="compliance" className="space-y-6">
            <ComplianceReports dateRange={dateRange} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default DocumentAnalyticsPage;