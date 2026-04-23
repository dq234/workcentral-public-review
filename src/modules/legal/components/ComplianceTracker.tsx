import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  Clock,
  FileText,
  Users,
  TrendingUp
} from 'lucide-react';

interface ComplianceItem {
  id: string;
  title: string;
  category: 'regulatory' | 'data_privacy' | 'employment' | 'contract' | 'corporate';
  status: 'compliant' | 'at_risk' | 'non_compliant' | 'pending_review';
  dueDate?: string;
  assignee?: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}

const ComplianceTracker: React.FC = () => {
  // Mock data for demonstration
  const complianceItems: ComplianceItem[] = [
    {
      id: '1',
      title: 'GDPR Data Privacy Assessment',
      category: 'data_privacy',
      status: 'compliant',
      dueDate: '2024-06-30',
      assignee: 'Data Protection Officer',
      description: 'Annual GDPR compliance review and documentation update',
      priority: 'high'
    },
    {
      id: '2',
      title: 'Employment Law Update Review',
      category: 'employment',
      status: 'pending_review',
      dueDate: '2024-03-15',
      assignee: 'HR Legal Counsel',
      description: 'Review new employment law changes and update policies',
      priority: 'medium'
    },
    {
      id: '3',
      title: 'Contract Template Standardization',
      category: 'contract',
      status: 'at_risk',
      dueDate: '2024-02-28',
      assignee: 'Legal Team',
      description: 'Update and standardize all contract templates',
      priority: 'high'
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'at_risk':
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'non_compliant':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'pending_review':
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
        return 'bg-green-100 text-green-800';
      case 'at_risk':
        return 'bg-orange-100 text-orange-800';
      case 'non_compliant':
        return 'bg-red-100 text-red-800';
      case 'pending_review':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'regulatory':
        return 'bg-purple-100 text-purple-800';
      case 'data_privacy':
        return 'bg-blue-100 text-blue-800';
      case 'employment':
        return 'bg-green-100 text-green-800';
      case 'contract':
        return 'bg-orange-100 text-orange-800';
      case 'corporate':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const complianceStats = {
    total: complianceItems.length,
    compliant: complianceItems.filter(item => item.status === 'compliant').length,
    atRisk: complianceItems.filter(item => item.status === 'at_risk').length,
    nonCompliant: complianceItems.filter(item => item.status === 'non_compliant').length,
    pendingReview: complianceItems.filter(item => item.status === 'pending_review').length
  };

  const complianceRate = Math.round((complianceStats.compliant / complianceStats.total) * 100);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Compliance Tracker</h2>
          <p className="text-muted-foreground">Monitor legal compliance across all business areas</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Compliance</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{complianceRate}%</div>
            <Progress value={complianceRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {complianceStats.compliant} of {complianceStats.total} items compliant
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">At Risk</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{complianceStats.atRisk}</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{complianceStats.pendingReview}</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Non-Compliant</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{complianceStats.nonCompliant}</div>
            <p className="text-xs text-muted-foreground">Immediate action needed</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Compliance Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {complianceItems.map((item) => (
            <div key={item.id} className="flex items-start justify-between p-4 border rounded-lg">
              <div className="flex items-start gap-3 flex-1">
                {getStatusIcon(item.status)}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">{item.title}</h4>
                    <Badge className={getCategoryColor(item.category)}>
                      {item.category.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    {item.dueDate && (
                      <span>Due: {new Date(item.dueDate).toLocaleDateString()}</span>
                    )}
                    {item.assignee && <span>Assignee: {item.assignee}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getPriorityColor(item.priority)}>
                  {item.priority}
                </Badge>
                <Badge className={getStatusColor(item.status)}>
                  {item.status.replace('_', ' ')}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default ComplianceTracker;