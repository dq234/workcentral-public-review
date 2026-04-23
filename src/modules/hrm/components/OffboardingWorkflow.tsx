import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import {
  CheckCircle,
  Clock,
  User,
  FileText,
  Key,
  CreditCard,
  MessageSquare,
  Plus,
  AlertTriangle,
  XCircle,
  Play,
  Ban,
  Eye,
  Calendar,
  Building2,
  Users,
  ChevronRight,
  History,
  Loader2,
  Search,
  Filter,
} from 'lucide-react';
import { useOffboarding, useOffboardingCase, OffboardingCase, OffboardingTask } from '../hooks/useOffboarding';
import { useHRData } from '../hooks/useHRData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { format } from 'date-fns';

// Status badge colors
const getStatusColor = (status: string) => {
  switch (status) {
    case 'done':
    case 'closed':
      return 'bg-success/10 text-success border-success/20';
    case 'in_progress':
      return 'bg-warning/10 text-warning border-warning/20';
    case 'pending':
    case 'open':
      return 'bg-muted text-muted-foreground';
    case 'blocked':
      return 'bg-destructive/10 text-destructive border-destructive/20';
    case 'skipped':
      return 'bg-secondary text-secondary-foreground';
    case 'ready_to_close':
      return 'bg-primary/10 text-primary border-primary/20';
    case 'cancelled':
      return 'bg-muted text-muted-foreground line-through';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

// Owner role icons and labels
const getRoleInfo = (role: string | null) => {
  switch (role) {
    case 'hr_admin':
      return { icon: Users, label: 'HR', color: 'text-blue-600' };
    case 'it_admin':
      return { icon: Key, label: 'IT', color: 'text-purple-600' };
    case 'finance_admin':
      return { icon: CreditCard, label: 'Finance', color: 'text-green-600' };
    case 'manager':
      return { icon: User, label: 'Manager', color: 'text-orange-600' };
    default:
      return { icon: FileText, label: 'Other', color: 'text-muted-foreground' };
  }
};

// Start Offboarding Dialog Component
const StartOffboardingDialog: React.FC<{
  onSuccess: (caseId: string) => void;
}> = ({ onSuccess }) => {
  const [open, setOpen] = useState(false);
  const [employeeId, setEmployeeId] = useState('');
  const [reason, setReason] = useState('');
  const [lastDay, setLastDay] = useState('');
  const { employees } = useHRData();
  const { createCase, isCreating } = useOffboarding();

  const activeEmployees = employees.filter(
    (e: any) => e.employment_status !== 'terminated' && e.employment_status !== 'inactive'
  );

  const handleSubmit = async () => {
    if (!employeeId) return;
    try {
      const caseId = await createCase({
        employeeId,
        reason: reason || undefined,
        lastDay: lastDay || undefined,
      });
      setOpen(false);
      setEmployeeId('');
      setReason('');
      setLastDay('');
      if (caseId) onSuccess(caseId);
    } catch (error) {
      // Error handled in hook
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Start Offboarding
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Start Offboarding Process</DialogTitle>
          <DialogDescription>
            Create an offboarding case for an employee. This will generate a checklist of tasks for various teams.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="employee">Employee *</Label>
            <Select value={employeeId} onValueChange={setEmployeeId}>
              <SelectTrigger>
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {activeEmployees.map((emp: any) => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.first_name} {emp.last_name} - {emp.position || emp.position_title || 'N/A'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Departure</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select reason" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="resignation">Resignation</SelectItem>
                <SelectItem value="termination">Termination</SelectItem>
                <SelectItem value="layoff">Layoff</SelectItem>
                <SelectItem value="retirement">Retirement</SelectItem>
                <SelectItem value="contract_end">Contract End</SelectItem>
                <SelectItem value="relocation">Relocation</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastDay">Last Working Day</Label>
            <Input
              id="lastDay"
              type="date"
              value={lastDay}
              onChange={(e) => setLastDay(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!employeeId || isCreating}>
            {isCreating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Case'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Case Detail Panel Component
const CaseDetailPanel: React.FC<{
  caseId: string;
  onClose: () => void;
}> = ({ caseId, onClose }) => {
  const {
    caseData,
    caseLoading,
    tasks,
    tasksLoading,
    events,
    eventsLoading,
    progress,
    tasksByRole,
    completeTask,
    skipTask,
    updateTaskStatus,
    isCompletingTask,
    isSkippingTask,
  } = useOffboardingCase(caseId);
  
  const { requestClosure, closeCase, cancelCase, isClosing, isCancelling } = useOffboarding();
  const [closureNote, setClosureNote] = useState('');
  const [forceClose, setForceClose] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [taskNote, setTaskNote] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  if (caseLoading || tasksLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        Case not found
      </div>
    );
  }

  const employee = caseData.employee;
  const incompleteTasks = tasks.filter(t => t.status !== 'done' && t.status !== 'skipped');

  const handleCompleteTask = (taskId: string) => {
    completeTask({ taskId, note: taskNote });
    setTaskNote('');
    setSelectedTaskId(null);
  };

  const handleSkipTask = (taskId: string) => {
    skipTask({ taskId, note: taskNote });
    setTaskNote('');
    setSelectedTaskId(null);
  };

  const handleCloseCase = () => {
    closeCase({ caseId, closureNote, forceClose });
    setShowCloseDialog(false);
  };

  return (
    <div className="space-y-6">
      {/* Case Header */}
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              {employee?.first_name} {employee?.last_name}
            </h2>
            <p className="text-muted-foreground">
              {employee?.position || employee?.position_title || 'N/A'} • {employee?.department || 'N/A'}
            </p>
          </div>
          <Badge className={getStatusColor(caseData.status)}>
            {caseData.status.replace('_', ' ')}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Last Day:</span>{' '}
            {caseData.last_day ? format(new Date(caseData.last_day), 'MMM dd, yyyy') : 'Not set'}
          </div>
          <div>
            <span className="text-muted-foreground">Reason:</span>{' '}
            {caseData.reason || 'Not specified'}
          </div>
          <div>
            <span className="text-muted-foreground">Started:</span>{' '}
            {format(new Date(caseData.initiated_at), 'MMM dd, yyyy')}
          </div>
          <div>
            <span className="text-muted-foreground">Progress:</span> {progress}%
          </div>
        </div>

        <Progress value={progress} className="h-2" />
      </div>

      <Separator />

      {/* Tasks by Role */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5 h-auto">
          <TabsTrigger value="all" className="text-xs">All ({tasks.length})</TabsTrigger>
          <TabsTrigger value="hr_admin" className="text-xs">HR ({tasksByRole.hr_admin?.length || 0})</TabsTrigger>
          <TabsTrigger value="it_admin" className="text-xs">IT ({tasksByRole.it_admin?.length || 0})</TabsTrigger>
          <TabsTrigger value="finance_admin" className="text-xs">Finance ({tasksByRole.finance_admin?.length || 0})</TabsTrigger>
          <TabsTrigger value="manager" className="text-xs">Manager ({tasksByRole.manager?.length || 0})</TabsTrigger>
        </TabsList>

        {['all', 'hr_admin', 'it_admin', 'finance_admin', 'manager'].map((tabValue) => (
          <TabsContent key={tabValue} value={tabValue} className="space-y-2">
            <ScrollArea className="h-[300px]">
              {(tabValue === 'all' ? tasks : tasksByRole[tabValue] || []).map((task) => {
                const roleInfo = getRoleInfo(task.owner_role);
                const RoleIcon = roleInfo.icon;
                const isSelected = selectedTaskId === task.id;

                return (
                  <div
                    key={task.id}
                    className={`p-3 border rounded-lg mb-2 transition-colors ${
                      isSelected ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {task.status === 'done' ? (
                        <CheckCircle className="h-5 w-5 text-success mt-0.5" />
                      ) : task.status === 'skipped' ? (
                        <Ban className="h-5 w-5 text-muted-foreground mt-0.5" />
                      ) : task.status === 'blocked' ? (
                        <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
                      ) : task.status === 'in_progress' ? (
                        <Play className="h-5 w-5 text-warning mt-0.5" />
                      ) : (
                        <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className={`font-medium ${task.status === 'done' ? 'line-through text-muted-foreground' : ''}`}>
                            {task.title}
                          </span>
                          <div className="flex items-center gap-2">
                            <RoleIcon className={`h-4 w-4 ${roleInfo.color}`} />
                            <Badge variant="outline" className="text-xs">
                              {roleInfo.label}
                            </Badge>
                          </div>
                        </div>
                        {task.description && (
                          <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                        )}
                        {task.due_date && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Due: {format(new Date(task.due_date), 'MMM dd, yyyy')}
                          </p>
                        )}
                        {task.completion_note && (
                          <p className="text-xs text-muted-foreground mt-1 italic">
                            Note: {task.completion_note}
                          </p>
                        )}

                        {/* Task Actions */}
                        {task.status !== 'done' && task.status !== 'skipped' && caseData.status !== 'closed' && caseData.status !== 'cancelled' && (
                          <div className="flex gap-2 mt-2">
                            {isSelected ? (
                              <div className="flex gap-2 w-full">
                                <Input
                                  placeholder="Add note (optional)"
                                  value={taskNote}
                                  onChange={(e) => setTaskNote(e.target.value)}
                                  className="flex-1"
                                />
                                <Button
                                  size="sm"
                                  onClick={() => handleCompleteTask(task.id)}
                                  disabled={isCompletingTask}
                                >
                                  Done
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleSkipTask(task.id)}
                                  disabled={isSkippingTask}
                                >
                                  Skip
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setSelectedTaskId(null)}
                                >
                                  Cancel
                                </Button>
                              </div>
                            ) : (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setSelectedTaskId(task.id)}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Complete
                                </Button>
                                {task.status === 'pending' && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => updateTaskStatus({ taskId: task.id, status: 'in_progress' })}
                                  >
                                    <Play className="h-4 w-4 mr-1" />
                                    Start
                                  </Button>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </ScrollArea>
          </TabsContent>
        ))}
      </Tabs>

      <Separator />

      {/* Case Actions */}
      {caseData.status !== 'closed' && caseData.status !== 'cancelled' && (
        <div className="flex flex-wrap gap-2">
          {caseData.status !== 'ready_to_close' && (
            <Button
              variant="outline"
              onClick={() => requestClosure({ caseId })}
              disabled={incompleteTasks.length > 0}
            >
              Request Closure
            </Button>
          )}
          <Dialog open={showCloseDialog} onOpenChange={setShowCloseDialog}>
            <DialogTrigger asChild>
              <Button>
                Close Case
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Close Offboarding Case</DialogTitle>
                <DialogDescription>
                  {incompleteTasks.length > 0
                    ? `There are ${incompleteTasks.length} incomplete tasks. Force close requires owner role.`
                    : 'All tasks are complete. Ready to close.'}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Closure Note</Label>
                  <Textarea
                    value={closureNote}
                    onChange={(e) => setClosureNote(e.target.value)}
                    placeholder="Add any final notes..."
                  />
                </div>
                {incompleteTasks.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="forceClose"
                      checked={forceClose}
                      onCheckedChange={(checked) => setForceClose(checked as boolean)}
                    />
                    <Label htmlFor="forceClose" className="text-sm">
                      Force close (Owner only) - {incompleteTasks.length} tasks incomplete
                    </Label>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowCloseDialog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleCloseCase}
                  disabled={isClosing || (incompleteTasks.length > 0 && !forceClose)}
                >
                  {isClosing ? 'Closing...' : 'Close Case'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button
            variant="destructive"
            onClick={() => cancelCase({ caseId })}
            disabled={isCancelling}
          >
            Cancel Case
          </Button>
        </div>
      )}

      <Separator />

      {/* Event Timeline */}
      <div>
        <h3 className="font-medium mb-3 flex items-center gap-2">
          <History className="h-4 w-4" />
          Activity Timeline
        </h3>
        <ScrollArea className="h-[200px]">
          {eventsLoading ? (
            <LoadingSpinner />
          ) : events.length === 0 ? (
            <p className="text-sm text-muted-foreground">No events yet</p>
          ) : (
            <div className="space-y-2">
              {events.map((event) => (
                <div key={event.id} className="flex gap-3 text-sm">
                  <div className="text-muted-foreground text-xs whitespace-nowrap">
                    {format(new Date(event.created_at), 'MMM dd HH:mm')}
                  </div>
                  <div>
                    <Badge variant="outline" className="text-xs">
                      {event.event_type.replace(/_/g, ' ')}
                    </Badge>
                    {event.event_payload && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {JSON.stringify(event.event_payload).substring(0, 100)}...
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
};

// Main Offboarding Workflow Component (DB-Backed)
const OffboardingWorkflow: React.FC = () => {
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { cases, casesLoading } = useOffboarding();

  // Filter cases
  const filteredCases = cases.filter((c) => {
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesSearch =
      !searchQuery ||
      c.employee?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.employee?.last_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Stats
  const activeCases = cases.filter((c) => c.status === 'in_progress').length;
  const pendingClosure = cases.filter((c) => c.status === 'ready_to_close').length;
  const blockedCases = cases.filter((c) => c.status === 'blocked').length;
  const thisMonth = cases.filter((c) => {
    const created = new Date(c.created_at);
    const now = new Date();
    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
  }).length;

  const handleCaseCreated = (caseId: string) => {
    setSelectedCaseId(caseId);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Helmet>
        <title>Offboarding Workflow | WorkCentral</title>
        <meta name="description" content="Manage employee offboarding processes with structured exit procedures and compliance tracking." />
      </Helmet>

      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Offboarding Workflow</h1>
          <p className="text-muted-foreground">
            Manage employee departures with structured exit procedures and compliance tracking
          </p>
        </div>
        <StartOffboardingDialog onSuccess={handleCaseCreated} />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Cases</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCases}</div>
            <p className="text-xs text-muted-foreground">In progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Closure</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingClosure}</div>
            <p className="text-xs text-muted-foreground">Ready to close</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blocked</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{blockedCases}</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisMonth}</div>
            <p className="text-xs text-muted-foreground">New cases</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cases List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Offboarding Cases</CardTitle>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 w-[200px]"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[150px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="ready_to_close">Ready to Close</SelectItem>
                    <SelectItem value="blocked">Blocked</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {casesLoading ? (
              <div className="flex items-center justify-center h-48">
                <LoadingSpinner />
              </div>
            ) : filteredCases.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <User className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>No offboarding cases found</p>
                <p className="text-sm">Click "Start Offboarding" to create one</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredCases.map((caseItem) => (
                  <div
                    key={caseItem.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedCaseId === caseItem.id
                        ? 'border-primary bg-primary/5'
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedCaseId(caseItem.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                          <User className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="font-medium">
                            {caseItem.employee?.first_name} {caseItem.employee?.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {caseItem.employee?.position || caseItem.employee?.position_title || 'N/A'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(caseItem.status)}>
                          {caseItem.status.replace('_', ' ')}
                        </Badge>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                      <span>
                        Last Day: {caseItem.last_day ? format(new Date(caseItem.last_day), 'MMM dd') : 'TBD'}
                      </span>
                      <span>
                        Started: {format(new Date(caseItem.created_at), 'MMM dd')}
                      </span>
                      {caseItem.reason && (
                        <Badge variant="outline" className="text-xs">
                          {caseItem.reason}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Case Detail Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Case Details</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedCaseId ? (
              <CaseDetailPanel
                caseId={selectedCaseId}
                onClose={() => setSelectedCaseId(null)}
              />
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Eye className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>Select a case to view details</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OffboardingWorkflow;
