import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Search, Filter, TrendingUp, Users, Award, AlertTriangle } from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

interface SkillLevel {
  skill: string;
  category: string;
  level: number; // 1-5
  targetLevel: number;
}

interface EmployeeCompetency {
  id: string;
  name: string;
  department: string;
  role: string;
  skills: SkillLevel[];
  overallScore: number;
}

const SKILL_CATEGORIES = ['Technical', 'Leadership', 'Communication', 'Problem Solving', 'Domain Knowledge', 'Collaboration'];

const SKILL_LABELS: Record<number, string> = {
  1: 'Beginner',
  2: 'Basic',
  3: 'Intermediate',
  4: 'Advanced',
  5: 'Expert',
};

// Default skills template for employees without assessments
const DEFAULT_SKILLS: SkillLevel[] = SKILL_CATEGORIES.map(cat => ({
  skill: cat,
  category: cat,
  level: 0,
  targetLevel: 3,
}));

const CompetencyMatrix: React.FC = () => {
  const { employees, isLoading } = useComprehensiveHR();
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');

  // Transform real employees into competency data
  const employeeCompetencies: EmployeeCompetency[] = useMemo(() => {
    if (!employees?.length) return [];
    return employees.map(emp => ({
      id: emp.id,
      name: `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || 'Unknown',
      department: emp.department || 'Unassigned',
      role: emp.position || 'Unknown',
      skills: DEFAULT_SKILLS,
      overallScore: 0,
    }));
  }, [employees]);

  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeCompetency | null>(null);

  // Auto-select first employee when data loads
  const activeEmployee = selectedEmployee || employeeCompetencies[0] || null;

  const departments = [...new Set(employeeCompetencies.map(e => e.department))];

  const filtered = employeeCompetencies.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchDept = departmentFilter === 'all' || e.department === departmentFilter;
    return matchSearch && matchDept;
  });

  const radarData = activeEmployee?.skills.map(s => ({
    subject: s.skill,
    current: s.level,
    target: s.targetLevel,
    fullMark: 5,
  })) ?? [];

  const gapAnalysis = activeEmployee?.skills
    .filter(s => s.level < s.targetLevel)
    .sort((a, b) => (b.targetLevel - b.level) - (a.targetLevel - a.level)) ?? [];

  const deptSkillAvg = SKILL_CATEGORIES.map(cat => {
    const emps = employeeCompetencies.length || 1;
    const avg = employeeCompetencies.reduce((sum, emp) => {
      const skill = emp.skills.find(s => s.skill === cat);
      return sum + (skill?.level ?? 0);
    }, 0) / emps;
    return { skill: cat, average: Math.round(avg * 10) / 10 };
  });

  const skillLevelColor = (level: number) => {
    if (level >= 4) return 'text-emerald-600';
    if (level >= 3) return 'text-amber-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Competency Matrix</h1>
          <p className="text-muted-foreground">Track skills, identify gaps, and plan development</p>
        </div>
      </div>

      {/* Summary Cards */}
      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="ml-3">Loading competency data...</p>
        </div>
      ) : employeeCompetencies.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium text-lg">No employees found</p>
              <p className="text-sm">Add employees to start tracking competencies and skills.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
      <>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Employees Assessed</p>
              <p className="text-2xl font-bold">{employeeCompetencies.length}</p>
            </div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-sm text-muted-foreground">Avg Competency Score</p>
              <p className="text-2xl font-bold">
                {employeeCompetencies.length ? (employeeCompetencies.reduce((s, e) => s + e.overallScore, 0) / employeeCompetencies.length).toFixed(1) : '0.0'}/5
              </p>
            </div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-600" />
            <div>
              <p className="text-sm text-muted-foreground">Top Performers</p>
              <p className="text-2xl font-bold">{employeeCompetencies.filter(e => e.overallScore >= 4).length}</p>
            </div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <div>
              <p className="text-sm text-muted-foreground">Skill Gaps Identified</p>
              <p className="text-2xl font-bold">
                {employeeCompetencies.reduce((s, e) => s + e.skills.filter(sk => sk.level < sk.targetLevel).length, 0)}
              </p>
            </div>
          </div>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="matrix">
        <TabsList>
          <TabsTrigger value="matrix">Skills Matrix</TabsTrigger>
          <TabsTrigger value="radar">Individual Radar</TabsTrigger>
          <TabsTrigger value="gaps">Gap Analysis</TabsTrigger>
          <TabsTrigger value="org">Organization Overview</TabsTrigger>
        </TabsList>

        <TabsContent value="matrix">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search employees..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
                </div>
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                  <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="text-left p-2 border-b text-sm font-medium text-muted-foreground">Employee</th>
                      <th className="text-left p-2 border-b text-sm font-medium text-muted-foreground">Role</th>
                      {SKILL_CATEGORIES.map(cat => (
                        <th key={cat} className="text-center p-2 border-b text-sm font-medium text-muted-foreground">{cat}</th>
                      ))}
                      <th className="text-center p-2 border-b text-sm font-medium text-muted-foreground">Overall</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(emp => (
                      <tr key={emp.id} className="hover:bg-muted/30 cursor-pointer" onClick={() => setSelectedEmployee(emp)}>
                        <td className="p-2 border-b">
                          <div className="font-medium text-sm">{emp.name}</div>
                          <div className="text-xs text-muted-foreground">{emp.department}</div>
                        </td>
                        <td className="p-2 border-b text-sm">{emp.role}</td>
                        {SKILL_CATEGORIES.map(cat => {
                          const skill = emp.skills.find(s => s.skill === cat);
                          const level = skill?.level ?? 0;
                          return (
                            <td key={cat} className="p-2 border-b text-center">
                              <span className={`text-sm font-semibold ${skillLevelColor(level)}`}>{level}</span>
                              <span className="text-xs text-muted-foreground">/{skill?.targetLevel ?? 5}</span>
                            </td>
                          );
                        })}
                        <td className="p-2 border-b text-center">
                          <Badge variant={emp.overallScore >= 4 ? 'default' : emp.overallScore >= 3 ? 'secondary' : 'destructive'}>
                            {emp.overallScore.toFixed(1)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="radar">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Select Employee</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {employeeCompetencies.map(emp => (
                  <div
                    key={emp.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      activeEmployee?.id === emp.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedEmployee(emp)}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-sm">{emp.name}</p>
                        <p className="text-xs text-muted-foreground">{emp.role} • {emp.department}</p>
                      </div>
                      <Badge variant="outline">{emp.overallScore.toFixed(1)}</Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {activeEmployee?.name ?? 'Select an employee'} — Skill Radar
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activeEmployee && (
                  <ResponsiveContainer width="100%" height={350}>
                    <RadarChart data={radarData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fontSize: 10 }} />
                      <Radar name="Current" dataKey="current" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} />
                      <Radar name="Target" dataKey="target" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.1} strokeDasharray="5 5" />
                    </RadarChart>
                  </ResponsiveContainer>
                )}
                <div className="flex justify-center gap-6 mt-2 text-xs">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-primary opacity-50" /> Current Level
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-destructive opacity-30 border border-dashed border-destructive" /> Target Level
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="gaps">
            <Card>
            <CardHeader><CardTitle className="text-lg">Skill Gap Analysis — {activeEmployee?.name ?? 'N/A'}</CardTitle></CardHeader>
            <CardContent>
              {gapAnalysis.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No skill gaps — this employee meets or exceeds all targets! 🎉</p>
              ) : (
                <div className="space-y-4">
                  {gapAnalysis.map(gap => (
                    <div key={gap.skill} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{gap.skill}</span>
                        <span className="text-muted-foreground">
                          {SKILL_LABELS[gap.level]} → {SKILL_LABELS[gap.targetLevel]}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={(gap.level / gap.targetLevel) * 100} className="flex-1" />
                        <span className="text-xs font-medium text-red-600">
                          Gap: {gap.targetLevel - gap.level} level{gap.targetLevel - gap.level > 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  ))}
                  <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-semibold text-sm mb-2">💡 Recommended Development Actions</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {gapAnalysis.map(gap => (
                        <li key={gap.skill}>• Enroll in {gap.skill} training program to advance from {SKILL_LABELS[gap.level]} to {SKILL_LABELS[gap.targetLevel]}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="org">
          <Card>
            <CardHeader><CardTitle className="text-lg">Organization-wide Skill Averages</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={deptSkillAvg}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="skill" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 5]} />
                  <Tooltip />
                  <Bar dataKey="average" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </>
      )}
    </div>
  );
};

export default CompetencyMatrix;
