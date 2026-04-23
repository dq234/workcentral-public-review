import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, Clock, FileText, Users, MapPin, Calendar } from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  category: 'documentation' | 'setup' | 'training' | 'meet-team';
  status: 'pending' | 'in-progress' | 'completed';
  dueDate?: string;
  assignedTo?: string;
  priority: 'low' | 'medium' | 'high';
}

interface OnboardingChecklist {
  id: string;
  employeeId: string;
  employeeName: string;
  position: string;
  department: string;
  startDate: string;
  progress: number;
  status: 'not-started' | 'in-progress' | 'completed';
  tasks: OnboardingTask[];
}

const EmployeeOnboarding: React.FC = () => {
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);

  const { employees, onboardingWorkflows, isLoading: hrLoading } = useComprehensiveHR();

  // Transform onboarding workflows data
  const onboardingChecklists: OnboardingChecklist[] = onboardingWorkflows ? onboardingWorkflows.map((workflow: any) => {
    // Get employee info
    const employee = employees?.find((emp: any) => emp.id === workflow.employee_id);
    
    // Transform tasks
    const tasks: OnboardingTask[] = workflow.hr_onboarding_tasks?.map((task: any) => ({
      id: task.id,
      title: task.title,
      description: task.description || '',
      category: task.category as any,
      status: task.status === 'pending' ? 'pending' : task.status === 'in_progress' ? 'in-progress' : task.status === 'completed' ? 'completed' : 'pending',
      dueDate: task.due_date,
      priority: task.priority as any,
      assignedTo: task.assigned_to
    })) || [];

    return {
      id: workflow.id,
      employeeId: workflow.employee_id,
      employeeName: employee ? `${employee.first_name} ${employee.last_name}` : 'Unknown Employee',
      position: employee?.position || 'Unknown Position',
      department: employee?.department || 'Unknown Department',
      startDate: workflow.start_date || new Date().toISOString().split('T')[0],
      progress: workflow.progress || 0,
      status: workflow.status === 'in_progress' ? 'in-progress' : workflow.status === 'completed' ? 'completed' : 'not-started',
      tasks
    };
  }) : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success/10 text-success';
      case 'in-progress': return 'bg-warning/10 text-warning';
      case 'pending': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'in-progress': return <Clock className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'documentation': return <FileText className="h-4 w-4" />;
      case 'setup': return <MapPin className="h-4 w-4" />;
      case 'training': return <Calendar className="h-4 w-4" />;
      case 'meet-team': return <Users className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-destructive';
      case 'medium': return 'border-l-warning';
      case 'low': return 'border-l-success';
      default: return 'border-l-muted';
    }
  };

  const selectedChecklist = selectedEmployee 
    ? onboardingChecklists.find(c => c.id === selectedEmployee)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Employee Onboarding</h2>
        <Button>New Employee</Button>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="checklists">Checklists</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Employees
                </CardTitle>
                <div className="text-2xl font-bold">{onboardingChecklists.length}</div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  In Progress
                </CardTitle>
                <div className="text-2xl font-bold">
                  {onboardingChecklists.filter(c => c.status === 'in-progress').length}
                </div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Completed
                </CardTitle>
                <div className="text-2xl font-bold">
                  {onboardingChecklists.filter(c => c.status === 'completed').length}
                </div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Average Progress
                </CardTitle>
                <div className="text-2xl font-bold">
                  {Math.round(onboardingChecklists.reduce((acc, c) => acc + c.progress, 0) / onboardingChecklists.length)}%
                </div>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Onboarding Activities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {onboardingChecklists.map((checklist) => (
                  <div 
                    key={checklist.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer"
                    onClick={() => setSelectedEmployee(checklist.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <h4 className="font-medium">{checklist.employeeName}</h4>
                        <p className="text-sm text-muted-foreground">
                          {checklist.position} • {checklist.department}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm font-medium">{checklist.progress}% Complete</div>
                        <Progress value={checklist.progress} className="w-24 h-2" />
                      </div>
                      <Badge className={getStatusColor(checklist.status)}>
                        {checklist.status.replace('-', ' ')}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="checklists" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Employee List */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Employees</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {onboardingChecklists.map((checklist) => (
                    <div
                      key={checklist.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedEmployee === checklist.id 
                          ? 'bg-primary/10 border-primary' 
                          : 'hover:bg-muted/50'
                      }`}
                      onClick={() => setSelectedEmployee(checklist.id)}
                    >
                      <div className="font-medium">{checklist.employeeName}</div>
                      <div className="text-sm text-muted-foreground">
                        {checklist.position}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <Progress value={checklist.progress} className="flex-1 h-1" />
                        <span className="text-xs text-muted-foreground">
                          {checklist.progress}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Checklist Details */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>
                  {selectedChecklist 
                    ? `${selectedChecklist.employeeName} - Onboarding Checklist`
                    : 'Select an Employee'
                  }
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedChecklist ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Start Date: {selectedChecklist.startDate}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Department: {selectedChecklist.department}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">{selectedChecklist.progress}%</div>
                        <p className="text-sm text-muted-foreground">Complete</p>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h4 className="font-medium">Tasks</h4>
                      {selectedChecklist.tasks.map((task) => (
                        <div 
                          key={task.id} 
                          className={`p-4 border rounded-lg border-l-4 ${getPriorityColor(task.priority)}`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3">
                              {getCategoryIcon(task.category)}
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <h5 className="font-medium">{task.title}</h5>
                                  <Badge variant="outline" className="text-xs">
                                    {task.priority}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {task.description}
                                </p>
                                {task.dueDate && (
                                  <p className="text-xs text-muted-foreground mt-2">
                                    Due: {task.dueDate}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(task.status)}
                              <Badge className={getStatusColor(task.status)}>
                                {task.status.replace('-', ' ')}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    Select an employee to view their onboarding checklist
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Onboarding Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card className="p-4">
                  <h4 className="font-medium mb-2">Software Engineer</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Technical onboarding with code reviews, system access, and team introductions
                  </p>
                  <Button variant="outline" size="sm" className="w-full">
                    Use Template
                  </Button>
                </Card>
                <Card className="p-4">
                  <h4 className="font-medium mb-2">Product Manager</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Product-focused onboarding with stakeholder meetings and roadmap reviews
                  </p>
                  <Button variant="outline" size="sm" className="w-full">
                    Use Template
                  </Button>
                </Card>
                <Card className="p-4">
                  <h4 className="font-medium mb-2">Sales Representative</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Sales training, CRM setup, and customer introduction process
                  </p>
                  <Button variant="outline" size="sm" className="w-full">
                    Use Template
                  </Button>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EmployeeOnboarding;