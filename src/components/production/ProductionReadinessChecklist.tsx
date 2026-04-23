import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, AlertTriangle, Clock, Rocket, Server, Database, Shield, Zap } from 'lucide-react';

interface ChecklistItem {
  id: string;
  category: string;
  name: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  automated: boolean;
}

export const ProductionReadinessChecklist = () => {
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([
    // Security
    {
      id: 'rls-policies',
      category: 'Security',
      name: 'Row Level Security Policies',
      description: 'All tables have appropriate RLS policies configured',
      status: 'completed',
      priority: 'critical',
      automated: true
    },
    {
      id: 'security-headers',
      category: 'Security',
      name: 'Security Headers',
      description: 'CSP, HSTS, and other security headers are configured',
      status: 'completed',
      priority: 'high',
      automated: true
    },
    {
      id: 'auth-rate-limiting',
      category: 'Security',
      name: 'Authentication Rate Limiting',
      description: 'Rate limiting is active for authentication endpoints',
      status: 'completed',
      priority: 'high',
      automated: true
    },
    
    // Performance
    {
      id: 'query-optimization',
      category: 'Performance',
      name: 'Database Query Optimization',
      description: 'All queries are optimized with proper indexes',
      status: 'completed',
      priority: 'high',
      automated: true
    },
    {
      id: 'caching-strategy',
      category: 'Performance',
      name: 'Caching Strategy',
      description: 'Appropriate caching is implemented for frequently accessed data',
      status: 'in_progress',
      priority: 'medium',
      automated: false
    },
    {
      id: 'cdn-setup',
      category: 'Performance',
      name: 'CDN Configuration',
      description: 'Static assets are served through CDN',
      status: 'pending',
      priority: 'medium',
      automated: false
    },
    
    // Monitoring
    {
      id: 'error-tracking',
      category: 'Monitoring',
      name: 'Error Tracking',
      description: 'Comprehensive error tracking and alerting is configured',
      status: 'completed',
      priority: 'critical',
      automated: true
    },
    {
      id: 'performance-monitoring',
      category: 'Monitoring',
      name: 'Performance Monitoring',
      description: 'Real-time performance metrics are being collected',
      status: 'completed',
      priority: 'high',
      automated: true
    },
    {
      id: 'uptime-monitoring',
      category: 'Monitoring',
      name: 'Uptime Monitoring',
      description: 'External uptime monitoring is configured',
      status: 'pending',
      priority: 'high',
      automated: false
    },
    
    // Infrastructure
    {
      id: 'backup-strategy',
      category: 'Infrastructure',
      name: 'Backup Strategy',
      description: 'Automated database backups are configured',
      status: 'completed',
      priority: 'critical',
      automated: true
    },
    {
      id: 'disaster-recovery',
      category: 'Infrastructure',
      name: 'Disaster Recovery Plan',
      description: 'Disaster recovery procedures are documented and tested',
      status: 'pending',
      priority: 'high',
      automated: false
    },
    {
      id: 'ssl-certificates',
      category: 'Infrastructure',
      name: 'SSL Certificates',
      description: 'Valid SSL certificates are configured for all domains',
      status: 'completed',
      priority: 'critical',
      automated: true
    },
    
    // Testing
    {
      id: 'test-coverage',
      category: 'Testing',
      name: 'Test Coverage',
      description: 'Code coverage is above 80% for critical paths',
      status: 'completed',
      priority: 'high',
      automated: true
    },
    {
      id: 'load-testing',
      category: 'Testing',
      name: 'Load Testing',
      description: 'Load testing has been performed for expected traffic',
      status: 'pending',
      priority: 'medium',
      automated: false
    },
    {
      id: 'security-testing',
      category: 'Testing',
      name: 'Security Testing',
      description: 'Security vulnerability scanning has been completed',
      status: 'completed',
      priority: 'critical',
      automated: true
    }
  ]);

  const categories = ['Security', 'Performance', 'Monitoring', 'Infrastructure', 'Testing'];
  
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Security': return <Shield className="h-4 w-4" />;
      case 'Performance': return <Zap className="h-4 w-4" />;
      case 'Monitoring': return <Server className="h-4 w-4" />;
      case 'Infrastructure': return <Database className="h-4 w-4" />;
      case 'Testing': return <CheckCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'failed': return 'destructive';
      case 'in_progress': return 'secondary';
      default: return 'outline';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  const toggleItemStatus = (itemId: string) => {
    setChecklistItems(prev => prev.map(item => 
      item.id === itemId 
        ? { 
            ...item, 
            status: item.status === 'completed' ? 'pending' : 'completed' 
          }
        : item
    ));
  };

  const runAutomatedChecks = () => {
    setChecklistItems(prev => prev.map(item => 
      item.automated 
        ? { ...item, status: 'in_progress' }
        : item
    ));

    // Simulate automated checks
    setTimeout(() => {
      setChecklistItems(prev => prev.map(item => 
        item.automated 
          ? { ...item, status: Math.random() > 0.1 ? 'completed' : 'failed' }
          : item
      ));
    }, 3000);
  };

  const overallProgress = (checklistItems.filter(item => item.status === 'completed').length / checklistItems.length) * 100;
  const criticalIssues = checklistItems.filter(item => item.priority === 'critical' && item.status !== 'completed').length;

  return (
    <div className="grid gap-6">
      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5" />
            Production Readiness Overview
          </CardTitle>
          <CardDescription>
            {checklistItems.filter(item => item.status === 'completed').length} of {checklistItems.length} checks completed
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Overall Progress</span>
              <span>{overallProgress.toFixed(0)}%</span>
            </div>
            <Progress value={overallProgress} className="h-2" />
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">Completed</div>
              <div className="text-2xl font-bold text-green-500">
                {checklistItems.filter(item => item.status === 'completed').length}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">In Progress</div>
              <div className="text-2xl font-bold text-blue-500">
                {checklistItems.filter(item => item.status === 'in_progress').length}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">Pending</div>
              <div className="text-2xl font-bold text-gray-500">
                {checklistItems.filter(item => item.status === 'pending').length}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">Critical Issues</div>
              <div className="text-2xl font-bold text-red-500">
                {criticalIssues}
              </div>
            </div>
          </div>

          <Button onClick={runAutomatedChecks} className="w-full">
            <CheckCircle className="h-4 w-4 mr-2" />
            Run Automated Checks
          </Button>
        </CardContent>
      </Card>

      {/* Checklist by Category */}
      {categories.map(category => {
        const categoryItems = checklistItems.filter(item => item.category === category);
        const completedCount = categoryItems.filter(item => item.status === 'completed').length;
        const categoryProgress = (completedCount / categoryItems.length) * 100;

        return (
          <Card key={category}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getCategoryIcon(category)}
                  {category}
                  <Badge variant="outline">
                    {completedCount}/{categoryItems.length}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  {categoryProgress.toFixed(0)}%
                </div>
              </CardTitle>
              <Progress value={categoryProgress} className="h-2" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {categoryItems.map(item => (
                  <div key={item.id} className="flex items-start justify-between p-3 border rounded-lg">
                    <div className="flex items-start gap-3">
                      <button onClick={() => toggleItemStatus(item.id)}>
                        {getStatusIcon(item.status)}
                      </button>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{item.name}</span>
                          <Badge variant={getPriorityColor(item.priority)} className="text-xs">
                            {item.priority}
                          </Badge>
                          {item.automated && (
                            <Badge variant="outline" className="text-xs">
                              Auto
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    <Badge variant={getStatusColor(item.status)}>
                      {item.status.replace('_', ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};