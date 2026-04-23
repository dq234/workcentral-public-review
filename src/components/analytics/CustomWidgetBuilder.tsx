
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardWidget, ChartConfig, MetricConfig } from '@/types/analytics';

interface CustomWidgetBuilderProps {
  widget?: DashboardWidget;
  onSave: (widget: Partial<DashboardWidget>) => Promise<any>;
  onClose: () => void;
}

const CustomWidgetBuilder: React.FC<CustomWidgetBuilderProps> = ({
  widget,
  onSave,
  onClose
}) => {
  const [title, setTitle] = useState(widget?.title || '');
  const [widgetType, setWidgetType] = useState<'chart' | 'metric' | 'table' | 'progress' | 'alert'>(
    widget?.widget_type || 'metric'
  );
  const [configuration, setConfiguration] = useState(widget?.configuration || {});
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) return;

    setIsLoading(true);
    try {
      await onSave({
        id: widget?.id,
        title,
        widget_type: widgetType,
        configuration,
        position: widget?.position || { x: 0, y: 0, w: 4, h: 3 }
      });
      onClose();
    } catch (error) {
      console.error('Error saving widget:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderConfigurationForm = () => {
    switch (widgetType) {
      case 'chart':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="chartType">Chart Type</Label>
              <Select
                value={configuration.chartType || 'line'}
                onValueChange={(value) => setConfiguration(prev => ({ ...prev, chartType: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select chart type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="line">Line Chart</SelectItem>
                  <SelectItem value="bar">Bar Chart</SelectItem>
                  <SelectItem value="pie">Pie Chart</SelectItem>
                  <SelectItem value="area">Area Chart</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="dataSource">Data Source</Label>
              <Select
                value={configuration.dataSource || ''}
                onValueChange={(value) => setConfiguration(prev => ({ ...prev, dataSource: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select data source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">Revenue</SelectItem>
                  <SelectItem value="users">Users</SelectItem>
                  <SelectItem value="services">Services</SelectItem>
                  <SelectItem value="bookings">Bookings</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="xAxis">X-Axis</Label>
                <Input
                  id="xAxis"
                  value={configuration.xAxis || ''}
                  onChange={(e) => setConfiguration(prev => ({ ...prev, xAxis: e.target.value }))}
                  placeholder="e.g., date"
                />
              </div>
              <div>
                <Label htmlFor="yAxis">Y-Axis</Label>
                <Input
                  id="yAxis"
                  value={configuration.yAxis || ''}
                  onChange={(e) => setConfiguration(prev => ({ ...prev, yAxis: e.target.value }))}
                  placeholder="e.g., amount"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="aggregation">Aggregation</Label>
              <Select
                value={configuration.aggregation || 'sum'}
                onValueChange={(value) => setConfiguration(prev => ({ ...prev, aggregation: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select aggregation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sum">Sum</SelectItem>
                  <SelectItem value="avg">Average</SelectItem>
                  <SelectItem value="count">Count</SelectItem>
                  <SelectItem value="max">Maximum</SelectItem>
                  <SelectItem value="min">Minimum</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );
        
      case 'metric':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="dataSource">Data Source</Label>
              <Select
                value={configuration.dataSource || ''}
                onValueChange={(value) => setConfiguration(prev => ({ ...prev, dataSource: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select data source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">Revenue</SelectItem>
                  <SelectItem value="users">Users</SelectItem>
                  <SelectItem value="services">Services</SelectItem>
                  <SelectItem value="performance">Performance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="metric">Metric</Label>
              <Input
                id="metric"
                value={configuration.metric || ''}
                onChange={(e) => setConfiguration(prev => ({ ...prev, metric: e.target.value }))}
                placeholder="e.g., total_amount"
              />
            </div>
            
            <div>
              <Label htmlFor="format">Display Format</Label>
              <Select
                value={configuration.format || 'number'}
                onValueChange={(value) => setConfiguration(prev => ({ ...prev, format: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="number">Number</SelectItem>
                  <SelectItem value="currency">Currency</SelectItem>
                  <SelectItem value="percentage">Percentage</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );
        
      default:
        return (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Configuration options for {widgetType} widgets will be available soon.
            </p>
          </div>
        );
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {widget ? 'Edit Widget' : 'Create Custom Widget'}
          </DialogTitle>
          <DialogDescription>
            Build a custom widget for your dashboard
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Widget Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter widget title"
              />
            </div>
            
            <div>
              <Label htmlFor="type">Widget Type</Label>
              <Select
                value={widgetType}
                onValueChange={(value: any) => setWidgetType(value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select widget type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="metric">Metric</SelectItem>
                  <SelectItem value="chart">Chart</SelectItem>
                  <SelectItem value="table">Table</SelectItem>
                  <SelectItem value="progress">Progress</SelectItem>
                  <SelectItem value="alert">Alert</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              {renderConfigurationForm()}
            </CardContent>
          </Card>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading || !title.trim()}>
            {isLoading ? 'Saving...' : 'Save Widget'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CustomWidgetBuilder;
