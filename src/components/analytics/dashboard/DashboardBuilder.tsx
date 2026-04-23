import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import {
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  Activity,
  Users,
  DollarSign,
  TrendingUp,
  Target,
  Eye,
  Clock,
  Settings,
  Plus,
  Trash2,
  Copy,
  Edit3,
  Save,
  Layout,
  Grid,
  Maximize2,
  Minimize2
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export interface DashboardWidget {
  id: string;
  type: 'metric' | 'chart' | 'table' | 'text' | 'gauge' | 'map';
  title: string;
  description?: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  config: WidgetConfig;
  data?: any;
}

export interface WidgetConfig {
  chartType?: 'line' | 'bar' | 'area' | 'pie' | 'doughnut';
  metric?: string;
  dataSource?: string;
  timeRange?: string;
  filters?: Record<string, any>;
  styling?: {
    color?: string;
    backgroundColor?: string;
    fontSize?: string;
    borderRadius?: string;
  };
  displayOptions?: {
    showLegend?: boolean;
    showGrid?: boolean;
    showValues?: boolean;
    animated?: boolean;
  };
}

export interface DashboardTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  widgets: DashboardWidget[];
  layout: 'grid' | 'freeform';
  thumbnail?: string;
}

interface DashboardBuilderProps {
  onSave?: (widgets: DashboardWidget[]) => void;
  initialWidgets?: DashboardWidget[];
}

const WIDGET_TYPES = [
  { type: 'metric', label: 'Metric Card', icon: Activity, description: 'Display key performance indicators' },
  { type: 'chart', label: 'Chart', icon: BarChart3, description: 'Visualize data with various chart types' },
  { type: 'table', label: 'Data Table', icon: Grid, description: 'Show detailed data in table format' },
  { type: 'text', label: 'Text Block', icon: Edit3, description: 'Add custom text and markdown content' },
  { type: 'gauge', label: 'Gauge', icon: Target, description: 'Display progress or completion metrics' },
];

const CHART_TYPES = [
  { type: 'line', label: 'Line Chart', icon: LineChartIcon },
  { type: 'bar', label: 'Bar Chart', icon: BarChart3 },
  { type: 'area', label: 'Area Chart', icon: Activity },
  { type: 'pie', label: 'Pie Chart', icon: PieChartIcon },
];

const DASHBOARD_TEMPLATES: DashboardTemplate[] = [
  {
    id: 'executive-overview',
    name: 'Executive Overview',
    description: 'High-level KPIs and trends for executives',
    category: 'business',
    layout: 'grid',
    widgets: [
      {
        id: 'revenue-metric',
        type: 'metric',
        title: 'Total Revenue',
        position: { x: 0, y: 0 },
        size: { width: 1, height: 1 },
        config: { metric: 'revenue', timeRange: 'last_30_days' }
      },
      {
        id: 'users-metric',
        type: 'metric',
        title: 'Active Users',
        position: { x: 1, y: 0 },
        size: { width: 1, height: 1 },
        config: { metric: 'active_users', timeRange: 'last_30_days' }
      },
      {
        id: 'revenue-chart',
        type: 'chart',
        title: 'Revenue Trend',
        position: { x: 0, y: 1 },
        size: { width: 2, height: 2 },
        config: { chartType: 'line', metric: 'revenue', timeRange: 'last_90_days' }
      }
    ]
  },
  {
    id: 'marketing-analytics',
    name: 'Marketing Analytics',
    description: 'Campaign performance and conversion metrics',
    category: 'marketing',
    layout: 'grid',
    widgets: [
      {
        id: 'conversion-rate',
        type: 'metric',
        title: 'Conversion Rate',
        position: { x: 0, y: 0 },
        size: { width: 1, height: 1 },
        config: { metric: 'conversion_rate', timeRange: 'last_7_days' }
      },
      {
        id: 'traffic-sources',
        type: 'chart',
        title: 'Traffic Sources',
        position: { x: 1, y: 0 },
        size: { width: 1, height: 2 },
        config: { chartType: 'pie', metric: 'traffic_sources', timeRange: 'last_30_days' }
      }
    ]
  }
];

export const DashboardBuilder: React.FC<DashboardBuilderProps> = ({
  onSave,
  initialWidgets = []
}) => {
  const [widgets, setWidgets] = useState<DashboardWidget[]>(initialWidgets);
  const [selectedWidget, setSelectedWidget] = useState<string | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [dashboardName, setDashboardName] = useState('My Dashboard');
  const [gridSize, setGridSize] = useState({ cols: 4, rows: 6 });
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  
  const { toast } = useToast();

  // Generate sample data for widgets
  const sampleData = useMemo(() => ({
    lineData: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => ({
      day,
      value: 0,
      previous: 0
    })),
    barData: ['Product A', 'Product B', 'Product C', 'Product D', 'Product E'].map(category => ({
      category,
      value: 0
    })),
    pieData: [
      { name: 'Direct', value: 0, color: '#3b82f6' },
      { name: 'Social', value: 0, color: '#10b981' },
      { name: 'Email', value: 0, color: '#f59e0b' },
      { name: 'Referral', value: 0, color: '#8b5cf6' }
    ]
  }), []);

  const addWidget = useCallback((type: DashboardWidget['type']) => {
    const newWidget: DashboardWidget = {
      id: `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      title: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
      position: { x: 0, y: 0 },
      size: { width: type === 'metric' ? 1 : 2, height: type === 'metric' ? 1 : 2 },
      config: {
        chartType: type === 'chart' ? 'line' : undefined,
        metric: 'revenue',
        timeRange: 'last_30_days',
        styling: {
          color: '#3b82f6',
          backgroundColor: '#ffffff',
          borderRadius: '8px'
        },
        displayOptions: {
          showLegend: true,
          showGrid: true,
          animated: true
        }
      }
    };

    setWidgets(prev => [...prev, newWidget]);
    setSelectedWidget(newWidget.id);
    
    toast({
      title: "Widget Added",
      description: `${type.charAt(0).toUpperCase() + type.slice(1)} widget has been added to your dashboard.`,
    });
  }, [toast]);

  const updateWidget = useCallback((widgetId: string, updates: Partial<DashboardWidget>) => {
    setWidgets(prev => prev.map(widget => 
      widget.id === widgetId ? { ...widget, ...updates } : widget
    ));
  }, []);

  const deleteWidget = useCallback((widgetId: string) => {
    setWidgets(prev => prev.filter(widget => widget.id !== widgetId));
    if (selectedWidget === widgetId) {
      setSelectedWidget(null);
    }
    
    toast({
      title: "Widget Deleted",
      description: "Widget has been removed from your dashboard.",
    });
  }, [selectedWidget, toast]);

  const duplicateWidget = useCallback((widgetId: string) => {
    const widget = widgets.find(w => w.id === widgetId);
    if (widget) {
      const duplicated = {
        ...widget,
        id: `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: `${widget.title} (Copy)`,
        position: { x: widget.position.x + 1, y: widget.position.y }
      };
      setWidgets(prev => [...prev, duplicated]);
      
      toast({
        title: "Widget Duplicated",
        description: "Widget has been duplicated successfully.",
      });
    }
  }, [widgets, toast]);

  const handleDragEnd = useCallback((result: DropResult) => {
    if (!result.destination) return;

    const sourceIndex = result.source.index;
    const destIndex = result.destination.index;

    if (sourceIndex === destIndex) return;

    const newWidgets = Array.from(widgets);
    const [reorderedWidget] = newWidgets.splice(sourceIndex, 1);
    newWidgets.splice(destIndex, 0, reorderedWidget);

    setWidgets(newWidgets);
  }, [widgets]);

  const applyTemplate = useCallback((template: DashboardTemplate) => {
    setWidgets(template.widgets);
    setDashboardName(template.name);
    setShowTemplates(false);
    
    toast({
      title: "Template Applied",
      description: `${template.name} template has been applied to your dashboard.`,
    });
  }, [toast]);

  const saveDashboard = useCallback(() => {
    onSave?.(widgets);
    
    toast({
      title: "Dashboard Saved",
      description: `"${dashboardName}" has been saved successfully.`,
    });
  }, [widgets, dashboardName, onSave, toast]);

  const renderWidget = (widget: DashboardWidget) => {
    const isSelected = selectedWidget === widget.id;
    
    switch (widget.type) {
      case 'metric':
        return (
          <Card className={`h-full cursor-pointer transition-all ${isSelected ? 'ring-2 ring-primary' : ''}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{widget.title}</p>
                  <p className="text-2xl font-bold">$45,231</p>
                  <p className="text-xs text-green-600 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    +12.5%
                  </p>
                </div>
                <div className="p-2 bg-primary/10 rounded-lg">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      
      case 'chart':
        const chartData = widget.config.chartType === 'pie' ? sampleData.pieData : 
                         widget.config.chartType === 'bar' ? sampleData.barData : 
                         sampleData.lineData;
        
        return (
          <Card className={`h-full cursor-pointer transition-all ${isSelected ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{widget.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                {(() => {
                  switch (widget.config.chartType) {
                    case 'line':
                      return (
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="day" />
                          <YAxis />
                          <Tooltip />
                          <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} />
                        </LineChart>
                      );
                    case 'bar':
                      return (
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="category" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="value" fill="hsl(var(--primary))" />
                        </BarChart>
                      );
                    case 'area':
                      return (
                        <AreaChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="day" />
                          <YAxis />
                          <Tooltip />
                          <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
                        </AreaChart>
                      );
                    case 'pie':
                      return (
                        <PieChart>
                          <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {chartData.map((entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      );
                    default:
                      return <div>Chart type not supported</div>;
                  }
                })()}
              </ResponsiveContainer>
            </CardContent>
          </Card>
        );
      
      case 'table':
        return (
          <Card className={`h-full cursor-pointer transition-all ${isSelected ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{widget.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {sampleData.barData.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b last:border-b-0">
                    <span className="font-medium">{item.category}</span>
                    <span className="text-muted-foreground">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      
      case 'text':
        return (
          <Card className={`h-full cursor-pointer transition-all ${isSelected ? 'ring-2 ring-primary' : ''}`}>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-2">{widget.title}</h3>
              <p className="text-sm text-muted-foreground">
                This is a customizable text widget. You can add any content, markdown, or HTML here.
              </p>
            </CardContent>
          </Card>
        );
      
      case 'gauge':
        const percentage = 75;
        return (
          <Card className={`h-full cursor-pointer transition-all ${isSelected ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{widget.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="2"
                  />
                  <path
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    strokeDasharray={`${percentage}, 100`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold">{percentage}%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      
      default:
        return (
          <Card className={`h-full cursor-pointer transition-all ${isSelected ? 'ring-2 ring-primary' : ''}`}>
            <CardContent className="p-4 flex items-center justify-center">
              <p className="text-muted-foreground">Unknown widget type</p>
            </CardContent>
          </Card>
        );
    }
  };

  const selectedWidgetData = selectedWidget ? widgets.find(w => w.id === selectedWidget) : null;

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-80 border-r bg-muted/10 p-4 overflow-y-auto">
        <div className="space-y-6">
          {/* Dashboard Info */}
          <div className="space-y-2">
            <Label htmlFor="dashboard-name">Dashboard Name</Label>
            <Input
              id="dashboard-name"
              value={dashboardName}
              onChange={(e) => setDashboardName(e.target.value)}
              placeholder="Enter dashboard name"
            />
          </div>

          {/* Templates */}
          <div>
            <Button
              variant="outline"
              onClick={() => setShowTemplates(!showTemplates)}
              className="w-full justify-start"
            >
              <Layout className="h-4 w-4 mr-2" />
              Templates
            </Button>
            
            {showTemplates && (
              <div className="mt-2 space-y-2">
                {DASHBOARD_TEMPLATES.map((template) => (
                  <div
                    key={template.id}
                    className="p-3 border rounded-lg cursor-pointer hover:bg-muted/50"
                    onClick={() => applyTemplate(template)}
                  >
                    <h4 className="font-medium text-sm">{template.name}</h4>
                    <p className="text-xs text-muted-foreground">{template.description}</p>
                    <Badge variant="secondary" className="text-xs mt-1">
                      {template.category}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Widget Types */}
          <div>
            <h3 className="font-semibold mb-3">Add Widgets</h3>
            <div className="grid grid-cols-1 gap-2">
              {WIDGET_TYPES.map((widgetType) => (
                <Button
                  key={widgetType.type}
                  variant="outline"
                  onClick={() => addWidget(widgetType.type as DashboardWidget['type'])}
                  className="justify-start h-auto p-3"
                >
                  <widgetType.icon className="h-4 w-4 mr-2" />
                  <div className="text-left">
                    <div className="text-sm font-medium">{widgetType.label}</div>
                    <div className="text-xs text-muted-foreground">{widgetType.description}</div>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          {/* Widget Configuration */}
          {selectedWidgetData && (
            <div>
              <h3 className="font-semibold mb-3">Widget Settings</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="widget-title">Title</Label>
                  <Input
                    id="widget-title"
                    value={selectedWidgetData.title}
                    onChange={(e) => updateWidget(selectedWidget!, { title: e.target.value })}
                  />
                </div>

                {selectedWidgetData.type === 'chart' && (
                  <div>
                    <Label htmlFor="chart-type">Chart Type</Label>
                    <Select
                      value={selectedWidgetData.config.chartType}
                      onValueChange={(value) => 
                        updateWidget(selectedWidget!, { 
                          config: { ...selectedWidgetData.config, chartType: value as any }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CHART_TYPES.map((chart) => (
                          <SelectItem key={chart.type} value={chart.type}>
                            <span className="flex items-center gap-2">
                              <chart.icon className="h-4 w-4" />
                              {chart.label}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div>
                  <Label htmlFor="time-range">Time Range</Label>
                  <Select
                    value={selectedWidgetData.config.timeRange}
                    onValueChange={(value) => 
                      updateWidget(selectedWidget!, { 
                        config: { ...selectedWidgetData.config, timeRange: value }
                      })
                    }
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

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => duplicateWidget(selectedWidget!)}
                    className="flex-1"
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Duplicate
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteWidget(selectedWidget!)}
                    className="flex-1"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="border-b p-4 flex items-center justify-between bg-background">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold">{dashboardName}</h2>
            <Badge variant="secondary">{widgets.length} widgets</Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setIsPreviewMode(!isPreviewMode)}
            >
              {isPreviewMode ? <Edit3 className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
              {isPreviewMode ? 'Edit' : 'Preview'}
            </Button>
            <Button onClick={saveDashboard}>
              <Save className="h-4 w-4 mr-2" />
              Save Dashboard
            </Button>
          </div>
        </div>

        {/* Dashboard Canvas */}
        <div className="flex-1 p-6 overflow-auto">
          {widgets.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Layout className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No widgets yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start building your dashboard by adding widgets from the sidebar
                </p>
                <Button onClick={() => addWidget('metric')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Widget
                </Button>
              </div>
            </div>
          ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="dashboard-grid">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="grid grid-cols-4 gap-4 min-h-full"
                    style={{
                      gridTemplateRows: `repeat(${gridSize.rows}, minmax(200px, 1fr))`
                    }}
                  >
                    {widgets.map((widget, index) => (
                      <Draggable key={widget.id} draggableId={widget.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`${snapshot.isDragging ? 'opacity-75' : ''}`}
                            style={{
                              gridColumn: `span ${widget.size.width}`,
                              gridRow: `span ${widget.size.height}`,
                              ...provided.draggableProps.style
                            }}
                            onClick={() => !isPreviewMode && setSelectedWidget(widget.id)}
                          >
                            <div className="h-full relative group">
                              {!isPreviewMode && (
                                <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <div className="flex gap-1">
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        duplicateWidget(widget.id);
                                      }}
                                      className="h-6 w-6 p-0"
                                    >
                                      <Copy className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteWidget(widget.id);
                                      }}
                                      className="h-6 w-6 p-0"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>
                              )}
                              {renderWidget(widget)}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          )}
        </div>
      </div>
    </div>
  );
};