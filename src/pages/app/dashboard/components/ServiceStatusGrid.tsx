
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  FileText, 
  Users, 
  Globe, 
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  Eye,
  Settings
} from 'lucide-react';

interface ServiceStatus {
  id: string;
  name: string;
  status: 'active' | 'pending' | 'setup_required' | 'inactive';
  progress?: number;
  lastUpdated: string;
  details: string;
  icon: React.ReactNode;
  category: string;
  nextAction?: string;
  metrics?: {
    label: string;
    value: string;
  }[];
}

const ServiceStatusGrid: React.FC = () => {
  const navigate = useNavigate();

  const getServiceViewPath = (serviceId: string) => {
    switch (serviceId) {
      case 'business-setup':
        return '/app/tools/assessments/business-formation';
      case 'virtual-office':
        return '/app/virtual-office';
      case 'physical-office':
        return '/app/office-suites';
      case 'digital-tools':
        return '/app/tools';
      case 'recruitment':
        return '/app/tools/assessments/recruitment';
      case 'training':
        return '/app/tools/assessments/training';
      default:
        return '/app/dashboard';
    }
  };

  const getServiceManagePath = (serviceId: string) => {
    switch (serviceId) {
      case 'business-setup':
        return '/app/tools/assessments/business-formation';
      case 'virtual-office':
        return '/app/virtual-office';
      case 'physical-office':
        return '/app/office-suites';
      case 'digital-tools':
        return '/app/tools';
      case 'recruitment':
        return '/app/tools/assessments/recruitment';
      case 'training':
        return '/app/tools/assessments/training';
      default:
        return '/app/dashboard';
    }
  };

  const services: ServiceStatus[] = [
    {
      id: 'business-setup',
      name: 'Business Registration',
      status: 'pending',
      progress: 60,
      lastUpdated: '2 hours ago',
      details: 'LLC Formation in progress - Documents under review',
      icon: <FileText className="h-5 w-5" />,
      category: 'Business Setup',
      nextAction: 'Complete EIN application',
      metrics: [
        { label: 'Step', value: '3 of 5' },
        { label: 'Time', value: '2-3 days' }
      ]
    },
    {
      id: 'virtual-office',
      name: 'Virtual Office',
      status: 'active',
      lastUpdated: '1 day ago',
      details: 'Lagos Victoria Island - Professional Plan',
      icon: <Building2 className="h-5 w-5" />,
      category: 'Virtual Office',
      metrics: [
        { label: 'Mail', value: '3 items' },
        { label: 'Calls', value: '12 this month' }
      ]
    },
    {
      id: 'physical-office',
      name: 'Physical Office',
      status: 'setup_required',
      lastUpdated: 'Never',
      details: 'No office space reserved',
      icon: <Calendar className="h-5 w-5" />,
      category: 'Physical Office',
      nextAction: 'Browse available offices'
    },
    {
      id: 'digital-tools',
      name: 'Digital Workspace',
      status: 'active',
      lastUpdated: '30 minutes ago',
      details: 'Professional Plan - 5 users active',
      icon: <Globe className="h-5 w-5" />,
      category: 'Digital Tools',
      metrics: [
        { label: 'Users', value: '5/10' },
        { label: 'Storage', value: '2.1 GB used' }
      ]
    },
    {
      id: 'recruitment',
      name: 'Talent Solutions',
      status: 'inactive',
      lastUpdated: 'Never',
      details: 'No active job postings',
      icon: <Users className="h-5 w-5" />,
      category: 'Recruitment',
      nextAction: 'Post your first job'
    },
    {
      id: 'training',
      name: 'Training Programs',
      status: 'pending',
      progress: 25,
      lastUpdated: '3 days ago',
      details: 'Leadership Excellence - Module 2 of 8',
      icon: <TrendingUp className="h-5 w-5" />,
      category: 'Training',
      nextAction: 'Continue course',
      metrics: [
        { label: 'Progress', value: '25%' },
        { label: 'Time Left', value: '6 weeks' }
      ]
    }
  ];

  const getStatusIcon = (status: ServiceStatus['status']) => {
    switch (status) {
      case 'active':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'setup_required':
        return <AlertCircle className="h-4 w-4 text-orange-500" />;
      case 'inactive':
        return <AlertCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: ServiceStatus['status']) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
      case 'setup_required':
        return 'bg-orange-100 text-orange-800 hover:bg-orange-200';
      case 'inactive':
        return 'bg-gray-100 text-gray-600 hover:bg-gray-200';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {services.map((service) => (
        <Card key={service.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-muted">
                  {service.icon}
                </div>
                <div>
                  <CardTitle className="text-sm">{service.name}</CardTitle>
                  <Badge variant="secondary" className="text-xs mt-1">
                    {service.category}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(service.status)}
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Status Badge */}
            <Badge className={`capitalize ${getStatusColor(service.status)}`}>
              {service.status.replace('_', ' ')}
            </Badge>

            {/* Progress Bar */}
            {service.progress !== undefined && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{service.progress}%</span>
                </div>
                <Progress value={service.progress} className="h-2" />
              </div>
            )}

            {/* Service Details */}
            <div>
              <p className="text-sm text-muted-foreground">{service.details}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Last updated: {service.lastUpdated}
              </p>
            </div>

            {/* Metrics */}
            {service.metrics && (
              <div className="grid grid-cols-2 gap-2">
                {service.metrics.map((metric, index) => (
                  <div key={index} className="text-center p-2 bg-muted rounded">
                    <p className="text-xs text-muted-foreground">{metric.label}</p>
                    <p className="text-sm font-medium">{metric.value}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1"
                onClick={() => navigate(getServiceViewPath(service.id))}
              >
                <Eye className="h-3 w-3 mr-1" />
                View
              </Button>
              {service.nextAction && (
                <Button 
                  size="sm" 
                  className="flex-1"
                  onClick={() => navigate(getServiceManagePath(service.id))}
                >
                  <Settings className="h-3 w-3 mr-1" />
                  {service.status === 'setup_required' ? 'Setup' : 'Manage'}
                </Button>
              )}
            </div>

            {/* Next Action */}
            {service.nextAction && (
              <div className="p-2 bg-blue-50 rounded text-xs">
                <p className="font-medium text-blue-900">Next: {service.nextAction}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ServiceStatusGrid;
