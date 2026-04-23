import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-picker';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Download, FileText, Calendar, Settings, Loader2 } from 'lucide-react';
import { useFinancialReports, ReportConfig } from '@/hooks/finance/useFinancialReports';
import { DateRange } from 'react-day-picker';

const ReportGenerator: React.FC = () => {
  const { generateReport, isGenerating, reportHistory } = useFinancialReports();
  const [reportType, setReportType] = useState<ReportConfig['type']>('comprehensive');
  const [format, setFormat] = useState<ReportConfig['format']>('pdf');
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), 0, 1), // Start of year
    to: new Date() // Today
  });
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeAnalytics, setIncludeAnalytics] = useState(true);

  const handleGenerateReport = async () => {
    if (!dateRange?.from || !dateRange?.to) return;

    const config: ReportConfig = {
      type: reportType,
      dateRange: {
        start: dateRange.from,
        end: dateRange.to
      },
      format,
      includeCharts,
      includeAnalytics
    };

    const result = await generateReport(config);
    if (result.success) {
      // Show success notification
      console.log('Report generated successfully:', result.fileName);
    } else {
      console.error('Failed to generate report:', result.error);
    }
  };

  const getReportTypeDescription = (type: ReportConfig['type']) => {
    switch (type) {
      case 'revenue':
        return 'Revenue trends, recurring vs one-time, service breakdown';
      case 'profit-loss':
        return 'P&L statement, margins, expense analysis';
      case 'cash-flow':
        return 'Cash inflows/outflows, forecasts, burn rate';
      case 'comprehensive':
        return 'Complete financial overview with all metrics';
      default:
        return '';
    }
  };

  const getFormatIcon = (fmt: ReportConfig['format']) => {
    switch (fmt) {
      case 'pdf':
        return <FileText className="h-4 w-4" />;
      case 'excel':
        return <FileText className="h-4 w-4" />;
      case 'csv':
        return <FileText className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Report Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Financial Report Generator
          </CardTitle>
          <CardDescription>
            Generate comprehensive financial reports with customizable options
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Report Type */}
          <div className="space-y-2">
            <Label htmlFor="report-type">Report Type</Label>
            <Select value={reportType} onValueChange={(value: ReportConfig['type']) => setReportType(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select report type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="comprehensive">Comprehensive Report</SelectItem>
                <SelectItem value="revenue">Revenue Analysis</SelectItem>
                <SelectItem value="profit-loss">Profit & Loss</SelectItem>
                <SelectItem value="cash-flow">Cash Flow Analysis</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              {getReportTypeDescription(reportType)}
            </p>
          </div>

          {/* Date Range */}
          <div className="space-y-2">
            <Label>Date Range</Label>
            <DatePickerWithRange
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
              className="w-full"
            />
          </div>

          {/* Format Selection */}
          <div className="space-y-2">
            <Label htmlFor="format">Export Format</Label>
            <Select value={format} onValueChange={(value: ReportConfig['format']) => setFormat(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">PDF Document</SelectItem>
                <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                <SelectItem value="csv">CSV Data</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Options */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="include-charts">Include Charts & Visualizations</Label>
              <Switch
                id="include-charts"
                checked={includeCharts}
                onCheckedChange={setIncludeCharts}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="include-analytics">Include Analytics & Insights</Label>
              <Switch
                id="include-analytics"
                checked={includeAnalytics}
                onCheckedChange={setIncludeAnalytics}
              />
            </div>
          </div>

          {/* Generate Button */}
          <Button 
            onClick={handleGenerateReport} 
            disabled={isGenerating || !dateRange?.from || !dateRange?.to}
            className="w-full"
            size="lg"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Report...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Generate {format.toUpperCase()} Report
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Report History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Recent Reports
          </CardTitle>
          <CardDescription>
            Previously generated financial reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          {reportHistory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No reports generated yet</p>
              <p className="text-sm">Generate your first financial report above</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reportHistory.slice(0, 10).map((report) => (
                <div key={report.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getFormatIcon(report.format)}
                    <div>
                      <p className="font-medium">{report.fileName}</p>
                      <p className="text-sm text-muted-foreground">
                        {report.generatedAt.toLocaleDateString()} at {report.generatedAt.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {report.type}
                    </Badge>
                    <Badge variant="outline">
                      {report.format}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportGenerator;