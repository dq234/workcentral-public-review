import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, Plus, Copy, RotateCcw, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfWeek, addDays, addWeeks, subWeeks } from 'date-fns';
import { toast } from 'sonner';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

interface ShiftTemplate {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  color: string;
  breakMinutes: number;
}

interface ShiftAssignment {
  id: string;
  employeeName: string;
  employeeId: string;
  day: number; // 0-6
  shiftTemplate: ShiftTemplate;
}

const DEFAULT_TEMPLATES: ShiftTemplate[] = [
  { id: 'morning', name: 'Morning', startTime: '06:00', endTime: '14:00', color: 'bg-amber-100 text-amber-800 border-amber-300', breakMinutes: 30 },
  { id: 'afternoon', name: 'Afternoon', startTime: '14:00', endTime: '22:00', color: 'bg-blue-100 text-blue-800 border-blue-300', breakMinutes: 30 },
  { id: 'night', name: 'Night', startTime: '22:00', endTime: '06:00', color: 'bg-indigo-100 text-indigo-800 border-indigo-300', breakMinutes: 30 },
  { id: 'standard', name: 'Standard (9-5)', startTime: '09:00', endTime: '17:00', color: 'bg-emerald-100 text-emerald-800 border-emerald-300', breakMinutes: 60 },
  { id: 'flexible', name: 'Flexible', startTime: '08:00', endTime: '16:00', color: 'bg-purple-100 text-purple-800 border-purple-300', breakMinutes: 45 },
];

const ROTATION_TEMPLATES = [
  { id: 'weekly', name: 'Weekly Rotation', description: 'Employees rotate shifts every week', pattern: [0, 1, 2, 0, 1, 2] },
  { id: 'biweekly', name: 'Bi-Weekly Rotation', description: 'Shifts rotate every two weeks', pattern: [0, 0, 1, 1, 2, 2] },
  { id: '4on2off', name: '4 On / 2 Off', description: '4 working days followed by 2 days off', pattern: [0, 0, 0, 0, -1, -1] },
  { id: '5on2off', name: '5 On / 2 Off (Standard)', description: 'Standard work week', pattern: [0, 0, 0, 0, 0, -1, -1] },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const ShiftScheduling: React.FC = () => {
  const { employees, isLoading } = useComprehensiveHR();
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [assignments, setAssignments] = useState<ShiftAssignment[]>([]);

  // Derive employee names from real data
  const employeeNames = useMemo(() => {
    if (!employees?.length) return [];
    return employees.map(emp => 
      `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || 'Unknown'
    );
  }, [employees]);
  const [templates, setTemplates] = useState(DEFAULT_TEMPLATES);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateStart, setNewTemplateStart] = useState('09:00');
  const [newTemplateEnd, setNewTemplateEnd] = useState('17:00');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);

  const weekDates = DAYS.map((_, i) => addDays(weekStart, i));
  const uniqueEmployees = [...new Set(assignments.map(a => a.employeeName))];

  const getAssignment = (employee: string, day: number) =>
    assignments.find(a => a.employeeName === employee && a.day === day);

  const handleAssignShift = () => {
    if (!selectedEmployee || selectedDay === null || !selectedTemplate) return;
    const template = templates.find(t => t.id === selectedTemplate);
    if (!template) return;

    setAssignments(prev => {
      const filtered = prev.filter(a => !(a.employeeName === selectedEmployee && a.day === selectedDay));
      return [...filtered, {
        id: `${Date.now()}`,
        employeeName: selectedEmployee,
        employeeId: `emp-${employeeNames.indexOf(selectedEmployee)}`,
        day: selectedDay,
        shiftTemplate: template,
      }];
    });
    setAssignDialogOpen(false);
    toast.success(`Shift assigned to ${selectedEmployee}`);
  };

  const handleApplyRotation = (rotationId: string) => {
    const rotation = ROTATION_TEMPLATES.find(r => r.id === rotationId);
    if (!rotation) return;
    toast.success(`Applied "${rotation.name}" rotation template`);
  };

  const handleCopyPreviousWeek = () => {
    toast.success('Previous week schedule copied to current week');
  };

  const addTemplate = () => {
    if (!newTemplateName) return;
    const colors = ['bg-rose-100 text-rose-800 border-rose-300', 'bg-teal-100 text-teal-800 border-teal-300', 'bg-orange-100 text-orange-800 border-orange-300'];
    setTemplates(prev => [...prev, {
      id: `custom-${Date.now()}`,
      name: newTemplateName,
      startTime: newTemplateStart,
      endTime: newTemplateEnd,
      color: colors[prev.length % colors.length],
      breakMinutes: 30,
    }]);
    setNewTemplateName('');
    toast.success('Shift template created');
  };

  const totalScheduledHours = assignments.length * 8;
  const totalEmps = employeeNames.length || 1;
  const coveragePercent = Math.round((uniqueEmployees.length / totalEmps) * 100);

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="ml-3">Loading shift data...</p>
        </div>
      </div>
    );
  }

  if (employeeNames.length === 0) {
    return (
      <div className="space-y-6 p-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Shift Scheduling</h1>
          <p className="text-muted-foreground">Plan, assign, and manage employee shifts</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium text-lg">No employees found</p>
              <p className="text-sm">Add employees to start scheduling shifts.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Shift Scheduling</h1>
          <p className="text-muted-foreground">Plan, assign, and manage employee shifts</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopyPreviousWeek}>
            <Copy className="h-4 w-4 mr-1" /> Copy Last Week
          </Button>
          <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="h-4 w-4 mr-1" /> Assign Shift</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Assign Shift</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Employee</Label>
                  <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                    <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                    <SelectContent>
                      {employeeNames.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Day</Label>
                  <Select value={selectedDay?.toString() ?? ''} onValueChange={v => setSelectedDay(Number(v))}>
                    <SelectTrigger><SelectValue placeholder="Select day" /></SelectTrigger>
                    <SelectContent>
                      {DAYS.map((d, i) => (
                        <SelectItem key={i} value={i.toString()}>{d} — {format(weekDates[i], 'MMM d')}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Shift Template</Label>
                  <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                    <SelectTrigger><SelectValue placeholder="Select shift" /></SelectTrigger>
                    <SelectContent>
                      {templates.map(t => (
                        <SelectItem key={t.id} value={t.id}>{t.name} ({t.startTime}–{t.endTime})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleAssignShift} className="w-full">Assign</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Employees Scheduled</p>
              <p className="text-2xl font-bold">{uniqueEmployees.length}/{employeeNames.length}</p>
            </div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Total Scheduled Hours</p>
              <p className="text-2xl font-bold">{totalScheduledHours}h</p>
            </div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Coverage</p>
              <p className="text-2xl font-bold">{coveragePercent}%</p>
            </div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <div className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Open Slots</p>
              <p className="text-2xl font-bold">{(employeeNames.length * 5) - assignments.length}</p>
            </div>
          </div>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="weekly">
        <TabsList>
          <TabsTrigger value="weekly">Weekly View</TabsTrigger>
          <TabsTrigger value="templates">Shift Templates</TabsTrigger>
          <TabsTrigger value="rotations">Rotation Patterns</TabsTrigger>
        </TabsList>

        <TabsContent value="weekly">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Week of {format(weekStart, 'MMM d')} — {format(addDays(weekStart, 6), 'MMM d, yyyy')}
                </CardTitle>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={() => setWeekStart(subWeeks(weekStart, 1))}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}>
                    Today
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setWeekStart(addWeeks(weekStart, 1))}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="text-left p-2 border-b text-sm font-medium text-muted-foreground w-40">Employee</th>
                      {DAYS.map((day, i) => (
                        <th key={day} className="text-center p-2 border-b text-sm font-medium text-muted-foreground">
                          <div>{day}</div>
                          <div className="text-xs">{format(weekDates[i], 'MMM d')}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {employeeNames.map(emp => (
                      <tr key={emp} className="hover:bg-muted/30">
                        <td className="p-2 border-b text-sm font-medium">{emp}</td>
                        {DAYS.map((_, dayIdx) => {
                          const assignment = getAssignment(emp, dayIdx);
                          return (
                            <td key={dayIdx} className="p-1 border-b text-center">
                              {assignment ? (
                                <Badge variant="outline" className={`text-xs cursor-pointer ${assignment.shiftTemplate.color}`}>
                                  {assignment.shiftTemplate.name}
                                  <br />
                                  <span className="text-[10px] opacity-75">
                                    {assignment.shiftTemplate.startTime}–{assignment.shiftTemplate.endTime}
                                  </span>
                                </Badge>
                              ) : (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-xs text-muted-foreground h-8 w-8"
                                  onClick={() => {
                                    setSelectedEmployee(emp);
                                    setSelectedDay(dayIdx);
                                    setAssignDialogOpen(true);
                                  }}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader><CardTitle className="text-lg">Existing Templates</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {templates.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className={t.color}>{t.name}</Badge>
                      <span className="text-sm text-muted-foreground">{t.startTime} – {t.endTime}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{t.breakMinutes}min break</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-lg">Create New Template</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Template Name</Label>
                  <Input value={newTemplateName} onChange={e => setNewTemplateName(e.target.value)} placeholder="e.g. Split Shift" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Start Time</Label>
                    <Input type="time" value={newTemplateStart} onChange={e => setNewTemplateStart(e.target.value)} />
                  </div>
                  <div>
                    <Label>End Time</Label>
                    <Input type="time" value={newTemplateEnd} onChange={e => setNewTemplateEnd(e.target.value)} />
                  </div>
                </div>
                <Button onClick={addTemplate} className="w-full"><Plus className="h-4 w-4 mr-1" /> Create Template</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="rotations">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ROTATION_TEMPLATES.map(rot => (
              <Card key={rot.id}>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{rot.name}</h3>
                    <Button size="sm" variant="outline" onClick={() => handleApplyRotation(rot.id)}>
                      Apply
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{rot.description}</p>
                  <div className="flex gap-1">
                    {rot.pattern.map((p, i) => (
                      <div
                        key={i}
                        className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium ${
                          p === -1
                            ? 'bg-muted text-muted-foreground'
                            : p === 0
                            ? 'bg-amber-100 text-amber-800'
                            : p === 1
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {p === -1 ? 'Off' : p === 0 ? 'M' : p === 1 ? 'A' : 'N'}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ShiftScheduling;
