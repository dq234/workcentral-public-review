import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Bot, 
  Zap, 
  Target, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  ArrowRight,
  Settings,
  Users,
  TrendingUp,
  Brain,
  Sparkles,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  category: string;
  customerType: 'vip' | 'enterprise' | 'standard' | 'trial';
  suggestedAgent?: string;
  aiConfidence: number;
  estimatedResolutionTime: number;
  similarTickets: number;
  autoActions: string[];
}

interface Agent {
  id: string;
  name: string;
  expertise: string[];
  currentLoad: number;
  maxLoad: number;
  avgResolutionTime: number;
  customerSatisfaction: number;
  status: 'available' | 'busy' | 'break' | 'offline';
}

interface RoutingRule {
  id: string;
  name: string;
  condition: string;
  action: string;
  priority: number;
  enabled: boolean;
  success_rate: number;
}

export const SmartTicketManagement: React.FC = () => {
  const [selectedView, setSelectedView] = useState<'queue' | 'routing' | 'analytics'>('queue');

  const pendingTickets: Ticket[] = [
    {
      id: 'TKT-001',
      title: 'Virtual office address verification needed',
      description: 'Customer needs help verifying their virtual office address for business registration with state authorities.',
      priority: 'high',
      category: 'Virtual Office',
      customerType: 'enterprise',
      suggestedAgent: 'Sarah Johnson',
      aiConfidence: 94,
      estimatedResolutionTime: 2.5,
      similarTickets: 8,
      autoActions: ['Send welcome guide', 'Schedule verification call']
    },
    {
      id: 'TKT-002',
      title: 'Meeting room booking system error',
      description: 'Unable to book conference room for next week. System shows availability but throws error on submission.',
      priority: 'urgent',
      category: 'Physical Office',
      customerType: 'vip',
      suggestedAgent: 'Mike Wilson',
      aiConfidence: 89,
      estimatedResolutionTime: 1.5,
      similarTickets: 12,
      autoActions: ['Check system status', 'Alternative room options']
    },
    {
      id: 'TKT-003',
      title: 'Invoice payment method update',
      description: 'Need to update payment method for monthly invoice. Credit card expired.',
      priority: 'normal',
      category: 'Billing',
      customerType: 'standard',
      suggestedAgent: 'Lisa Chen',
      aiConfidence: 97,
      estimatedResolutionTime: 0.5,
      similarTickets: 25,
      autoActions: ['Send payment portal link', 'Update billing info']
    }
  ];

  const agents: Agent[] = [
    {
      id: 'agent1',
      name: 'Sarah Johnson',
      expertise: ['Virtual Office', 'Business Setup', 'Compliance'],
      currentLoad: 8,
      maxLoad: 15,
      avgResolutionTime: 16.2,
      customerSatisfaction: 96,
      status: 'available'
    },
    {
      id: 'agent2',
      name: 'Mike Wilson',
      expertise: ['Physical Office', 'Technical Issues', 'Space Management'],
      currentLoad: 12,
      maxLoad: 15,
      avgResolutionTime: 18.7,
      customerSatisfaction: 92,
      status: 'busy'
    },
    {
      id: 'agent3',
      name: 'Lisa Chen',
      expertise: ['Billing', 'Payments', 'Subscriptions'],
      currentLoad: 6,
      maxLoad: 12,
      avgResolutionTime: 12.1,
      customerSatisfaction: 98,
      status: 'available'
    },
    {
      id: 'agent4',
      name: 'Alex Rodriguez',
      expertise: ['Business Registration', 'Legal', 'Documentation'],
      currentLoad: 10,
      maxLoad: 14,
      avgResolutionTime: 20.5,
      customerSatisfaction: 94,
      status: 'break'
    }
  ];

  const routingRules: RoutingRule[] = [
    {
      id: 'rule1',
      name: 'VIP Customer Priority',
      condition: 'Customer Type = VIP',
      action: 'Route to Senior Agent + High Priority',
      priority: 1,
      enabled: true,
      success_rate: 98
    },
    {
      id: 'rule2',
      name: 'Billing Issue Auto-Route',
      condition: 'Category = Billing',
      action: 'Route to Lisa Chen',
      priority: 2,
      enabled: true,
      success_rate: 95
    },
    {
      id: 'rule3',
      name: 'Technical Issue Escalation',
      condition: 'Priority = Urgent + Category = Technical',
      action: 'Route to Mike Wilson + Notify Manager',
      priority: 3,
      enabled: true,
      success_rate: 92
    },
    {
      id: 'rule4',
      name: 'Off-Hours Auto-Response',
      condition: 'Time = After Hours',
      action: 'Send Auto-Response + Create Ticket',
      priority: 4,
      enabled: true,
      success_rate: 89
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'normal':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'low':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCustomerTypeColor = (type: string) => {
    switch (type) {
      case 'vip':
        return 'bg-purple-100 text-purple-800';
      case 'enterprise':
        return 'bg-indigo-100 text-indigo-800';
      case 'standard':
        return 'bg-green-100 text-green-800';
      case 'trial':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getAgentStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-emerald-100 text-emerald-800';
      case 'busy':
        return 'bg-red-100 text-red-800';
      case 'break':
        return 'bg-orange-100 text-orange-800';
      case 'offline':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const renderTicketQueue = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Bot className="h-5 w-5 text-blue-600" />
          AI-Powered Ticket Queue
        </h3>
        <Button size="sm">
          <Zap className="h-4 w-4 mr-2" />
          Auto-Route All
        </Button>
      </div>

      <div className="space-y-3">
        {pendingTickets.map((ticket) => (
          <Card key={ticket.id} className="border-2 hover:shadow-md transition-all duration-200">
            <CardContent className="p-4">
              <div className="space-y-3">
                {/* Ticket Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono text-sm text-muted-foreground">{ticket.id}</span>
                      <Badge className={getPriorityColor(ticket.priority)}>
                        {ticket.priority}
                      </Badge>
                      <Badge className={getCustomerTypeColor(ticket.customerType)}>
                        {ticket.customerType}
                      </Badge>
                      <Badge variant="outline">{ticket.category}</Badge>
                    </div>
                    <h4 className="font-semibold text-foreground">{ticket.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {ticket.description}
                    </p>
                  </div>
                </div>

                {/* AI Insights */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-lg border">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium text-purple-800">AI Analysis</span>
                    <Badge variant="secondary" className="text-xs">
                      {ticket.aiConfidence}% confidence
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                    <div>
                      <div className="text-muted-foreground">Suggested Agent:</div>
                      <div className="font-medium text-blue-700">{ticket.suggestedAgent}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Est. Resolution:</div>
                      <div className="font-medium text-green-700">{ticket.estimatedResolutionTime}h</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Similar Cases:</div>
                      <div className="font-medium text-purple-700">{ticket.similarTickets} found</div>
                    </div>
                  </div>
                </div>

                {/* Auto Actions */}
                <div className="space-y-2">
                  <div className="text-sm font-medium text-foreground">Recommended Actions:</div>
                  <div className="flex flex-wrap gap-2">
                    {ticket.autoActions.map((action, index) => (
                      <Button key={index} variant="outline" size="sm" className="text-xs">
                        <Sparkles className="h-3 w-3 mr-1" />
                        {action}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <Button size="sm" className="bg-gradient-to-r from-blue-600 to-purple-600">
                      <Bot className="h-4 w-4 mr-2" />
                      AI Route
                    </Button>
                    <Button variant="outline" size="sm">
                      Manual Assign
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm">
                    View Details <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderRoutingRules = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Settings className="h-5 w-5 text-purple-600" />
          Smart Routing Rules
        </h3>
        <Button size="sm">
          <Settings className="h-4 w-4 mr-2" />
          Add Rule
        </Button>
      </div>

      <div className="space-y-3">
        {routingRules.map((rule) => (
          <Card key={rule.id} className="border hover:shadow-sm transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-semibold">{rule.name}</h4>
                    <Badge variant={rule.enabled ? 'default' : 'secondary'}>
                      {rule.enabled ? 'Active' : 'Disabled'}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Priority {rule.priority}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">When: </span>
                      <span className="font-medium">{rule.condition}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Then: </span>
                      <span className="font-medium">{rule.action}</span>
                    </div>
                  </div>
                  
                  <div className="mt-2 flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-600 font-medium">
                        {rule.success_rate}% success rate
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderAgentStatus = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Users className="h-5 w-5 text-green-600" />
        Agent Availability & Load
      </h3>

      <div className="grid gap-4 md:grid-cols-2">
        {agents.map((agent) => (
          <Card key={agent.id} className="border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                    <span className="text-white font-medium text-sm">
                      {agent.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold">{agent.name}</h4>
                    <Badge className={getAgentStatusColor(agent.status)}>
                      {agent.status}
                    </Badge>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-bold">
                    {agent.currentLoad}/{agent.maxLoad}
                  </div>
                  <div className="text-xs text-muted-foreground">Current Load</div>
                </div>
              </div>
              
              {/* Load bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                <div 
                  className={cn(
                    'h-2 rounded-full transition-all duration-300',
                    agent.currentLoad / agent.maxLoad > 0.8 ? 'bg-red-500' :
                    agent.currentLoad / agent.maxLoad > 0.6 ? 'bg-orange-500' : 'bg-green-500'
                  )}
                  style={{ width: `${(agent.currentLoad / agent.maxLoad) * 100}%` }}
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Avg Resolution:</span>
                  <span className="font-medium">{agent.avgResolutionTime}h</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Customer Satisfaction:</span>
                  <span className="font-medium">{agent.customerSatisfaction}%</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {agent.expertise.map((skill, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Bot className="h-6 w-6 text-blue-600" />
          Smart Ticket Management
        </h2>
        <div className="flex gap-2">
          <Button
            variant={selectedView === 'queue' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedView('queue')}
          >
            Ticket Queue
          </Button>
          <Button
            variant={selectedView === 'routing' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedView('routing')}
          >
            Routing Rules
          </Button>
          <Button
            variant={selectedView === 'analytics' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedView('analytics')}
          >
            Agent Status
          </Button>
        </div>
      </div>

      {/* Content */}
      {selectedView === 'queue' && renderTicketQueue()}
      {selectedView === 'routing' && renderRoutingRules()}
      {selectedView === 'analytics' && renderAgentStatus()}
    </div>
  );
};