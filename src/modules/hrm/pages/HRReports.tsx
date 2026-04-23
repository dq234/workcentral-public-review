
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { FileText, Download, Calendar, Users, TrendingUp, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

const HRReports: React.FC = () => {
  const [reportType, setReportType] = useState<string>('');
  const [dateRange, setDateRange] = useState<{ from?: string; to?: string }>({});

  const reportTypes = [
    { value: 'attendance', label: 'Attendance Report', icon: Calendar },
    { value: 'leave', label: 'Leave Analysis', icon: Users },
    { value: 'performance', label: 'Performance Review Summary', icon: TrendingUp },
    { value: 'payroll', label: 'Payroll Report', icon: FileText },
    { value: 'attrition', label: 'Attrition Analysis', icon: AlertTriangle },
  ];

  const handleGenerateReport = () => {
    toast.info(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} report generation is under development.`);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Helmet>
        <title>HR Reports | WorkCentral</title>
        <meta name="description" content="Generate comprehensive HR reports and analytics." />
      </Helmet>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">HR Reports</h1>
        <p className="text-muted-foreground">
          Generate comprehensive reports and analytics for HR management
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Report Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Report Type</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  {reportTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <type.icon className="h-4 w-4" />
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Date Range</label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={dateRange.from || ''}
                  onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                  placeholder="From date"
                />
                <Input
                  type="date"
                  value={dateRange.to || ''}
                  onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                  placeholder="To date"
                />
              </div>
            </div>

            <Button 
              onClick={handleGenerateReport} 
              className="w-full"
              disabled={!reportType}
            >
              <FileText className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: 'Monthly Attendance Report', date: '2024-01-15', type: 'Attendance' },
                { name: 'Q4 Performance Summary', date: '2024-01-10', type: 'Performance' },
                { name: 'Leave Analysis December', date: '2024-01-05', type: 'Leave' },
              ].map((report, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{report.name}</h4>
                    <p className="text-sm text-muted-foreground">{report.type} • Generated on {report.date}</p>
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HRReports;
