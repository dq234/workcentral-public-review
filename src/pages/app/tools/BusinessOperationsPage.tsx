import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { 
  Building2, 
  BarChart3, 
  Users, 
  FileText, 
  Calendar, 
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Target,
  DollarSign,
  Workflow,
  Settings,
  Play,
  Pause,
  Plus,
  MoreHorizontal,
  ArrowRight,
  Zap,
  Bot,
  UserCheck,
  Package,
  Briefcase,
  ClipboardList,
  PieChart,
  Activity
} from "lucide-react";

interface BusinessMetric {
  id: string;
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
}

interface BusinessProcess {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'paused' | 'draft';
  automation_level: number;
  last_run: string;
  success_rate: number;
  category: string;
}

interface OperationalTool {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  status: 'connected' | 'disconnected' | 'pending';
  category: string;
  url: string;
}

const BusinessOperationsPage: React.FC = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");

  // Sample data
  const businessMetrics: BusinessMetric[] = [
    {
      id: '1',
      title: 'Revenue',
      value: '₦2.4M',
      change: '+12.5%',
      trend: 'up',
      icon: <DollarSign className="h-4 w-4" />
    },
    {
      id: '2',
      title: 'Active Projects',
      value: '24',
      change: '+3',
      trend: 'up',
      icon: <Briefcase className="h-4 w-4" />
    },
    {
      id: '3',
      title: 'Team Productivity',
      value: '87%',
      change: '+5.2%',
      trend: 'up',
      icon: <TrendingUp className="h-4 w-4" />
    },
    {
      id: '4',
      title: 'Customer Satisfaction',
      value: '4.8/5',
      change: '+0.3',
      trend: 'up',
      icon: <Target className="h-4 w-4" />
    }
  ];

  const businessProcesses: BusinessProcess[] = [
    {
      id: '1',
      name: 'Invoice Processing',
      description: 'Automated invoice generation and approval workflow',
      status: 'active',
      automation_level: 85,
      last_run: '2 hours ago',
      success_rate: 98.5,
      category: 'Finance'
    },
    {
      id: '2',
      name: 'Client Onboarding',
      description: 'End-to-end client onboarding and document collection',
      status: 'active',
      automation_level: 70,
      last_run: '1 hour ago',
      success_rate: 94.2,
      category: 'Sales'
    },
    {
      id: '3',
      name: 'Project Reporting',
      description: 'Weekly project status reports and stakeholder updates',
      status: 'active',
      automation_level: 60,
      last_run: '5 hours ago',
      success_rate: 96.8,
      category: 'Operations'
    },
    {
      id: '4',
      name: 'Expense Approval',
      description: 'Employee expense submission and approval workflow',
      status: 'paused',
      automation_level: 45,
      last_run: '2 days ago',
      success_rate: 92.1,
      category: 'Finance'
    }
  ];

  const operationalTools: OperationalTool[] = [
    {
      id: '1',
      name: 'CRM System',
      description: 'Customer relationship management and sales tracking',
      icon: <UserCheck className="h-5 w-5" />,
      status: 'connected',
      category: 'Sales',
      url: '/app/tools/crm'
    },
    {
      id: '2',
      name: 'Project Management',
      description: 'Task management and project tracking',
      icon: <ClipboardList className="h-5 w-5" />,
      status: 'connected',
      category: 'Operations',
      url: '/app/tools/project-management'
    },
    {
      id: '3',
      name: 'Accounting Tools',
      description: 'Financial management and reporting',
      icon: <DollarSign className="h-5 w-5" />,
      status: 'connected',
      category: 'Finance',
      url: '/app/tools/accounting'
    },
    {
      id: '4',
      name: 'Analytics Dashboard',
      description: 'Business intelligence and data insights',
      icon: <PieChart className="h-5 w-5" />,
      status: 'connected',
      category: 'Analytics',
      url: '/app/tools/analytics'
    },
    {
      id: '5',
      name: 'Inventory Management',
      description: 'Stock tracking and supply chain management',
      icon: <Package className="h-5 w-5" />,
      status: 'pending',
      category: 'Operations',
      url: '/app/tools/inventory'
    },
    {
      id: '6',
      name: 'Workflow Automation',
      description: 'Process automation and workflow management',
      icon: <Workflow className="h-5 w-5" />,
      status: 'disconnected',
      category: 'Automation',
      url: '/app/tools/workflows'
    }
  ];

  const quickActions = [
    {
      title: 'Create New Project',
      description: 'Start a new project with templates',
      icon: <Plus className="h-4 w-4" />,
      action: () => toast({ title: "Create New Project", description: "Navigate to the Projects tool to create and manage projects." })
    },
    {
      title: 'Generate Report',
      description: 'Create business performance report',
      icon: <FileText className="h-4 w-4" />,
      action: () => toast({ title: "Generate Report", description: "Navigate to the Analytics tool to create comprehensive reports." })
    },
    {
      title: 'Run Automation',
      description: 'Execute workflow automation',
      icon: <Bot className="h-4 w-4" />,
      action: () => toast({ title: "Workflow Automation", description: "This capability is being rolled out. Request early access from your dashboard." })
    },
    {
      title: 'Schedule Meeting',
      description: 'Book team or client meeting',
      icon: <Calendar className="h-4 w-4" />,
      action: () => toast({ title: "Schedule Meeting", description: "Use the booking system to reserve meeting rooms and spaces." })
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'connected':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'paused':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'draft':
      case 'disconnected':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-3 w-3 text-green-600" />;
      case 'down':
        return <TrendingUp className="h-3 w-3 text-red-600 rotate-180" />;
      default:
        return <Activity className="h-3 w-3 text-gray-600" />;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Helmet>
        <title>Business Operations | WorkCentral Tools</title>
        <meta name="description" content="Comprehensive business operations management tools and automation" />
      </Helmet>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Building2 className="h-8 w-8" />
            Business Operations
          </h1>
          <p className="text-muted-foreground">
            Streamline your business processes with intelligent automation and comprehensive management tools
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Process
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="processes">Processes</TabsTrigger>
          <TabsTrigger value="tools">Tools</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {businessMetrics.map((metric) => (
              <Card key={metric.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {metric.icon}
                      <span className="text-sm font-medium text-muted-foreground">
                        {metric.title}
                      </span>
                    </div>
                    {getTrendIcon(metric.trend)}
                  </div>
                  <div className="mt-2">
                    <div className="text-2xl font-bold">{metric.value}</div>
                    <div className="text-xs text-muted-foreground">
                      {metric.change} from last month
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {quickActions.map((action, index) => (
                  <Card key={index} className="cursor-pointer hover:bg-accent transition-colors" onClick={action.action}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-md">
                          {action.icon}
                        </div>
                        <div>
                          <div className="font-medium">{action.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {action.description}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { action: 'Invoice #INV-2024-0156 processed', time: '2 minutes ago', status: 'success' },
                  { action: 'New client onboarded: Acme Corp', time: '1 hour ago', status: 'success' },
                  { action: 'Weekly report generated', time: '3 hours ago', status: 'success' },
                  { action: 'Expense approval required', time: '5 hours ago', status: 'pending' }
                ].map((activity, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b last:border-b-0">
                    <div className="flex items-center gap-3">
                      {activity.status === 'success' ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                      )}
                      <span className="text-sm">{activity.action}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{activity.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="processes" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Business Processes</h2>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Process
            </Button>
          </div>

          <div className="grid gap-4">
            {businessProcesses.map((process) => (
              <Card key={process.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold">{process.name}</h3>
                        <Badge className={getStatusColor(process.status)}>
                          {process.status}
                        </Badge>
                        <Badge variant="outline">{process.category}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {process.description}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <div className="text-sm font-medium mb-2">Automation Level</div>
                      <div className="flex items-center gap-2">
                        <Progress value={process.automation_level} className="flex-1" />
                        <span className="text-sm font-medium">{process.automation_level}%</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium mb-2">Success Rate</div>
                      <div className="text-lg font-semibold text-green-600">
                        {process.success_rate}%
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium mb-2">Last Run</div>
                      <div className="text-sm text-muted-foreground">
                        {process.last_run}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    {process.status === 'active' ? (
                      <Button variant="outline" size="sm">
                        <Pause className="h-3 w-3 mr-1" />
                        Pause
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm">
                        <Play className="h-3 w-3 mr-1" />
                        Resume
                      </Button>
                    )}
                    <Button variant="outline" size="sm">
                      <BarChart3 className="h-3 w-3 mr-1" />
                      Analytics
                    </Button>
                    <Button variant="outline" size="sm">
                      <Settings className="h-3 w-3 mr-1" />
                      Configure
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tools" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Operational Tools</h2>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Tool
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {operationalTools.map((tool) => (
              <Card key={tool.id} className="hover:bg-accent/50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-md">
                        {tool.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold">{tool.name}</h3>
                        <Badge variant="outline" className="mt-1">
                          {tool.category}
                        </Badge>
                      </div>
                    </div>
                    <Badge className={getStatusColor(tool.status)}>
                      {tool.status}
                    </Badge>
                  </div>

                  <p className="text-sm text-muted-foreground mb-4">
                    {tool.description}
                  </p>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Open Tool
                      <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Settings className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Automation Center</h2>
            <Button>
              <Zap className="h-4 w-4 mr-2" />
              Create Automation
            </Button>
          </div>

          {/* Automation Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">Active Automations</span>
                </div>
                <div className="text-2xl font-bold">12</div>
                <div className="text-xs text-muted-foreground">
                  +3 this month
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">Time Saved</span>
                </div>
                <div className="text-2xl font-bold">145h</div>
                <div className="text-xs text-muted-foreground">
                  This month
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium">Efficiency Gain</span>
                </div>
                <div className="text-2xl font-bold">87%</div>
                <div className="text-xs text-muted-foreground">
                  Average across processes
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Automation Templates */}
          <Card>
            <CardHeader>
              <CardTitle>Automation Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    title: 'Invoice Automation',
                    description: 'Automatically generate and send invoices',
                    category: 'Finance',
                    icon: <DollarSign className="h-4 w-4" />
                  },
                  {
                    title: 'Lead Nurturing',
                    description: 'Automated email sequences for leads',
                    category: 'Sales',
                    icon: <Users className="h-4 w-4" />
                  },
                  {
                    title: 'Project Updates',
                    description: 'Weekly project status reports',
                    category: 'Operations',
                    icon: <FileText className="h-4 w-4" />
                  },
                  {
                    title: 'Customer Follow-up',
                    description: 'Post-service customer satisfaction survey',
                    category: 'Support',
                    icon: <UserCheck className="h-4 w-4" />
                  },
                  {
                    title: 'Inventory Alerts',
                    description: 'Low stock notifications and reordering',
                    category: 'Operations',
                    icon: <Package className="h-4 w-4" />
                  },
                  {
                    title: 'Expense Processing',
                    description: 'Employee expense approval workflow',
                    category: 'Finance',
                    icon: <Briefcase className="h-4 w-4" />
                  }
                ].map((template, index) => (
                  <Card key={index} className="cursor-pointer hover:bg-accent transition-colors">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-primary/10 rounded-md">
                          {template.icon}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">{template.title}</div>
                          <div className="text-xs text-muted-foreground mb-2">
                            {template.description}
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {template.category}
                          </Badge>
                        </div>
                      </div>
                      <Button size="sm" className="w-full mt-3">
                        Use Template
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BusinessOperationsPage;