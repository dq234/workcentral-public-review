import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, Lightbulb, TrendingUp, AlertCircle, Zap, Clock } from 'lucide-react';
import { useInternalAI } from '@/hooks/useInternalAI';
import { cn } from '@/lib/utils';

interface InternalAIAssistantProps {
  department?: 'sales' | 'support' | 'finance' | 'hr' | 'legal' | 'executive';
  className?: string;
}

const departmentConfig = {
  sales: {
    icon: TrendingUp,
    color: 'text-green-500',
    actions: [
      { id: 'lead_analysis', label: 'Analyze Leads', description: 'Get insights on lead quality and conversion potential' },
      { id: 'pipeline_optimization', label: 'Optimize Pipeline', description: 'Improve sales pipeline efficiency' },
      { id: 'forecast_analysis', label: 'Sales Forecast', description: 'Generate sales predictions and trends' }
    ]
  },
  support: {
    icon: AlertCircle,
    color: 'text-blue-500',
    actions: [
      { id: 'ticket_analysis', label: 'Analyze Tickets', description: 'Get insights on support ticket patterns' },
      { id: 'resolution_optimization', label: 'Optimize Resolution', description: 'Improve ticket resolution times' },
      { id: 'satisfaction_analysis', label: 'Customer Satisfaction', description: 'Analyze customer satisfaction trends' }
    ]
  },
  finance: {
    icon: TrendingUp,
    color: 'text-yellow-500',
    actions: [
      { id: 'expense_analysis', label: 'Analyze Expenses', description: 'Get insights on spending patterns' },
      { id: 'budget_planning', label: 'Budget Planning', description: 'Optimize budget allocation' },
      { id: 'cash_flow_analysis', label: 'Cash Flow', description: 'Analyze cash flow patterns' }
    ]
  },
  hr: {
    icon: Brain,
    color: 'text-purple-500',
    actions: [
      { id: 'employee_analysis', label: 'Employee Insights', description: 'Analyze employee performance and satisfaction' },
      { id: 'recruitment_optimization', label: 'Optimize Recruitment', description: 'Improve hiring processes' },
      { id: 'leave_analysis', label: 'Leave Analysis', description: 'Analyze leave patterns and planning' }
    ]
  },
  legal: {
    icon: AlertCircle,
    color: 'text-red-500',
    actions: [
      { id: 'contract_analysis', label: 'Contract Review', description: 'Analyze contracts for risks and opportunities' },
      { id: 'compliance_check', label: 'Compliance Check', description: 'Monitor compliance status' },
      { id: 'risk_assessment', label: 'Risk Assessment', description: 'Assess legal risks and mitigation' }
    ]
  },
  executive: {
    icon: Zap,
    color: 'text-indigo-500',
    actions: [
      { id: 'kpi_analysis', label: 'KPI Analysis', description: 'Analyze key performance indicators' },
      { id: 'strategic_insights', label: 'Strategic Insights', description: 'Get strategic business insights' },
      { id: 'performance_optimization', label: 'Performance Optimization', description: 'Optimize overall performance' }
    ]
  }
};

const InternalAIAssistant: React.FC<InternalAIAssistantProps> = ({ 
  department,
  className 
}) => {
  const { generateInsight, insights, isLoading } = useInternalAI();
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  const handleActionClick = async (dept: string, actionId: string) => {
    setSelectedAction(actionId);
    await generateInsight({
      department: dept as any,
      action: actionId,
      context: 'dashboard_analysis'
    });
    setSelectedAction(null);
  };

  const departments = department ? [department] : Object.keys(departmentConfig) as Array<keyof typeof departmentConfig>;

  return (
    <Card className={cn("animate-fade-in", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          AI-Powered Internal Operations
        </CardTitle>
        <CardDescription>
          Intelligent insights and automation for your internal teams
        </CardDescription>
      </CardHeader>
      <CardContent>
        {departments.length === 1 ? (
          // Single department view
          <div className="space-y-4">
            {renderDepartmentActions(departments[0], handleActionClick, selectedAction, isLoading)}
          </div>
        ) : (
          // Multi-department tabs view
          <Tabs defaultValue={departments[0]} className="space-y-4">
            <TabsList className="grid grid-cols-3 lg:grid-cols-6">
              {departments.map((dept) => {
                const config = departmentConfig[dept];
                const Icon = config.icon;
                return (
                  <TabsTrigger key={dept} value={dept} className="text-xs">
                    <Icon className={cn("h-4 w-4 mr-1", config.color)} />
                    {dept.charAt(0).toUpperCase() + dept.slice(1)}
                  </TabsTrigger>
                );
              })}
            </TabsList>
            
            {departments.map((dept) => (
              <TabsContent key={dept} value={dept} className="space-y-4">
                {renderDepartmentActions(dept, handleActionClick, selectedAction, isLoading)}
              </TabsContent>
            ))}
          </Tabs>
        )}

        {/* Recent Insights */}
        {insights.length > 0 && (
          <div className="mt-6 space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-yellow-500" />
              Recent AI Insights
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {insights.slice(0, 3).map((insight, index) => (
                <div key={index} className="p-3 bg-muted rounded-lg text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <Badge variant="outline" className="text-xs">
                      {insight.department}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(insight.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                  <p className="text-foreground line-clamp-2">{insight.insight}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

function renderDepartmentActions(
  dept: string, 
  handleActionClick: (dept: string, actionId: string) => void,
  selectedAction: string | null,
  isLoading: boolean
) {
  const config = departmentConfig[dept as keyof typeof departmentConfig];
  const Icon = config.icon;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Icon className={cn("h-5 w-5", config.color)} />
        <h3 className="font-medium capitalize">{dept} AI Assistant</h3>
      </div>
      
      <div className="grid gap-2">
        {config.actions.map((action) => (
          <Button
            key={action.id}
            variant="outline"
            className="justify-start h-auto p-3 hover-scale"
            onClick={() => handleActionClick(dept, action.id)}
            disabled={isLoading && selectedAction === action.id}
          >
            <div className="text-left">
              <div className="font-medium">{action.label}</div>
              <div className="text-xs text-muted-foreground">{action.description}</div>
            </div>
            {isLoading && selectedAction === action.id && (
              <div className="ml-auto">
                <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            )}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default InternalAIAssistant;