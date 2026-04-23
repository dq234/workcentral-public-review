
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnalyticsReport } from '@/types/analytics';

interface ReportBuilderProps {
  report?: AnalyticsReport;
  onSave: (report: Partial<AnalyticsReport>) => Promise<any>;
  onClose: () => void;
}

const ReportBuilder: React.FC<ReportBuilderProps> = ({
  report,
  onSave,
  onClose
}) => {
  const [name, setName] = useState(report?.name || '');
  const [reportType, setReportType] = useState<'revenue' | 'usage' | 'performance' | 'custom'>(
    report?.report_type || 'revenue'
  );
  const [isScheduled, setIsScheduled] = useState(report?.is_scheduled || false);
  const [filters, setFilters] = useState(report?.filters || {});
  const [configuration, setConfiguration] = useState(report?.configuration || {});
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;

    setIsLoading(true);
    try {
      await onSave({
        id: report?.id,
        name,
        report_type: reportType,
        filters,
        configuration,
        is_scheduled: isScheduled,
        date_range: {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString()
        }
      });
      onClose();
    } catch (error) {
      console.error('Error saving report:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {report ? 'Edit Report' : 'Create Analytics Report'}
          </DialogTitle>
          <DialogDescription>
            Build a custom analytics report with filters and scheduling
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Report Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter report name"
              />
            </div>
            
            <div>
              <Label htmlFor="type">Report Type</Label>
              <Select
                value={reportType}
                onValueChange={(value: any) => setReportType(value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">Revenue Report</SelectItem>
                  <SelectItem value="usage">Usage Report</SelectItem>
                  <SelectItem value="performance">Performance Report</SelectItem>
                  <SelectItem value="custom">Custom Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Report Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Include Data</Label>
                <div className="space-y-2 mt-2">
                  {[
                    { key: 'revenue', label: 'Revenue Data' },
                    { key: 'users', label: 'User Activity' },
                    { key: 'services', label: 'Service Usage' },
                    { key: 'performance', label: 'Performance Metrics' }
                  ].map((item) => (
                    <div key={item.key} className="flex items-center space-x-2">
                      <Checkbox
                        id={item.key}
                        checked={configuration[item.key] || false}
                        onCheckedChange={(checked) => 
                          setConfiguration(prev => ({ ...prev, [item.key]: checked === true }))
                        }
                      />
                      <Label htmlFor={item.key} className="text-sm">
                        {item.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <Label>Grouping</Label>
                <Select
                  value={configuration.groupBy || 'day'}
                  onValueChange={(value) => setConfiguration(prev => ({ ...prev, groupBy: value }))}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Group by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">By Day</SelectItem>
                    <SelectItem value="week">By Week</SelectItem>
                    <SelectItem value="month">By Month</SelectItem>
                    <SelectItem value="service">By Service</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Scheduling</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="scheduled"
                  checked={isScheduled}
                  onCheckedChange={(checked) => setIsScheduled(checked === true)}
                />
                <Label htmlFor="scheduled" className="text-sm">
                  Generate this report automatically
                </Label>
              </div>
              
              {isScheduled && (
                <div className="mt-4">
                  <Label>Frequency</Label>
                  <Select defaultValue="weekly">
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading || !name.trim()}>
            {isLoading ? 'Saving...' : 'Save Report'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReportBuilder;
