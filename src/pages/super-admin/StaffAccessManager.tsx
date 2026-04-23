/**
 * StaffAccessManager — requires 'super_admin' role.
 * Route-level protection via AuthGuard requiredRole="super_admin" in protected-routes.tsx.
 */
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Users, Shield, Building2, Search, Plus, Edit, 
  Eye, AlertTriangle, CheckCircle, Clock, History
} from 'lucide-react';

interface StaffProfile {
  id: string;
  user_id: string;
  full_name: string;
  wc_id_number: string | null;
  job_title: string | null;
  department_id: string | null;
  employment_type: string;
  is_internal_staff: boolean;
  created_at: string;
}

interface Department {
  id: string;
  name: string;
  code: string;
  description: string | null;
}

interface WcModule {
  id: string;
  key: string;
  name: string;
  category: string | null;
}

interface StaffRole {
  id: string;
  user_id: string;
  role_key: string;
  is_active: boolean;
}

interface AccessOverride {
  id: string;
  user_id: string;
  module_id: string;
  allowed_actions: Record<string, boolean> | null;
  reason: string;
  expires_at: string | null;
}

interface AuditLogEntry {
  id: string;
  actor_id: string;
  target_user_id: string | null;
  action: string;
  payload: Record<string, any> | null;
  created_at: string;
}

const STAFF_ROLES = [
  { key: 'CEO', label: 'Chief Executive Officer', level: 'executive' },
  { key: 'COO', label: 'Chief Operating Officer', level: 'executive' },
  { key: 'HR_MANAGER', label: 'HR Manager', level: 'manager' },
  { key: 'ACCOUNTANT', label: 'Accountant', level: 'staff' },
  { key: 'HUB_MANAGER', label: 'Hub Manager', level: 'manager' },
  { key: 'OPS_MANAGER', label: 'Operations Manager', level: 'manager' },
  { key: 'INTERNAL_SALES', label: 'Internal Sales', level: 'staff' },
  { key: 'MARKETING_LEAD', label: 'Marketing Lead', level: 'manager' },
  { key: 'CONTENT_CREATOR', label: 'Content Creator', level: 'staff' },
  { key: 'MAINTENANCE', label: 'Maintenance', level: 'staff' },
  { key: 'OFFICE_ASSISTANT', label: 'Office Assistant', level: 'staff' },
  { key: 'INTERN', label: 'Intern', level: 'intern' },
];

const StaffAccessManager: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('staff');
  const [searchTerm, setSearchTerm] = useState('');
  const [staffProfiles, setStaffProfiles] = useState<StaffProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [modules, setModules] = useState<WcModule[]>([]);
  const [staffRoles, setStaffRoles] = useState<StaffRole[]>([]);
  const [overrides, setOverrides] = useState<AccessOverride[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStaff, setSelectedStaff] = useState<StaffProfile | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [overrideDialogOpen, setOverrideDialogOpen] = useState(false);

  // Edit form state
  const [editDepartment, setEditDepartment] = useState('');
  const [editRole, setEditRole] = useState('');
  
  // Override form state
  const [overrideModule, setOverrideModule] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideActions, setOverrideActions] = useState({
    read: true,
    write: false,
    approve: false,
    admin: false
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load all data in parallel
      const [
        { data: staffData },
        { data: deptData },
        { data: moduleData },
        { data: roleData },
        { data: overrideData },
        { data: auditData }
      ] = await Promise.all([
        supabase.from('staff_profiles').select('*').order('full_name'),
        supabase.from('wc_departments').select('*').eq('is_active', true),
        supabase.from('wc_modules').select('*').eq('is_active', true),
        supabase.from('staff_role_assignments').select('*'),
        supabase.from('staff_access_overrides').select('*') as any,
        supabase.from('staff_access_audit_log').select('*').order('created_at', { ascending: false }).limit(100) as any
      ]);

      setStaffProfiles(staffData || []);
      setDepartments(deptData || []);
      setModules(moduleData || []);
      setStaffRoles(roleData || []);
      setOverrides((overrideData || []) as AccessOverride[]);
      setAuditLogs((auditData || []) as AuditLogEntry[]);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load staff access data');
    } finally {
      setLoading(false);
    }
  };

  const getDepartmentName = (deptId: string | null) => {
    if (!deptId) return 'Unassigned';
    const dept = departments.find(d => d.id === deptId);
    return dept?.name || 'Unknown';
  };

  const getDepartmentCode = (deptId: string | null) => {
    if (!deptId) return null;
    const dept = departments.find(d => d.id === deptId);
    return dept?.code || null;
  };

  const getStaffRole = (userId: string) => {
    const role = staffRoles.find(r => r.user_id === userId && r.is_active);
    return role?.role_key || null;
  };

  const getRoleBadgeColor = (roleKey: string | null) => {
    if (!roleKey) return 'secondary';
    if (['CEO', 'COO'].includes(roleKey)) return 'destructive';
    if (roleKey.includes('MANAGER') || roleKey.includes('LEAD')) return 'default';
    return 'outline';
  };

  const handleAssignDepartment = async () => {
    if (!selectedStaff || !editDepartment || !user) return;

    try {
      const { error } = await supabase.rpc('assign_staff_department', {
        p_target_user_id: selectedStaff.user_id,
        p_department_code: editDepartment,
        p_actor_id: user.id
      });

      if (error) throw error;

      toast.success('Department assigned successfully');
      setEditDialogOpen(false);
      loadData();
    } catch (error: any) {
      console.error('Error assigning department:', error);
      toast.error(error.message || 'Failed to assign department');
    }
  };

  const handleAssignRole = async () => {
    if (!selectedStaff || !editRole || !user) return;

    try {
      const { error } = await supabase.rpc('assign_staff_role', {
        p_target_user_id: selectedStaff.user_id,
        p_role_key: editRole,
        p_actor_id: user.id
      });

      if (error) throw error;

      toast.success('Role assigned successfully');
      setEditDialogOpen(false);
      loadData();
    } catch (error: any) {
      console.error('Error assigning role:', error);
      toast.error(error.message || 'Failed to assign role');
    }
  };

  const handleGrantOverride = async () => {
    if (!selectedStaff || !overrideModule || !overrideReason || !user) return;

    try {
      const { error } = await supabase.rpc('grant_module_override', {
        p_target_user_id: selectedStaff.user_id,
        p_module_key: overrideModule,
        p_allowed_actions: overrideActions,
        p_reason: overrideReason,
        p_actor_id: user.id
      });

      if (error) throw error;

      toast.success('Module override granted');
      setOverrideDialogOpen(false);
      setOverrideReason('');
      setOverrideModule('');
      loadData();
    } catch (error: any) {
      console.error('Error granting override:', error);
      toast.error(error.message || 'Failed to grant override');
    }
  };

  const openEditDialog = (staff: StaffProfile) => {
    setSelectedStaff(staff);
    setEditDepartment(getDepartmentCode(staff.department_id) || '');
    setEditRole(getStaffRole(staff.user_id) || '');
    setEditDialogOpen(true);
  };

  const openOverrideDialog = (staff: StaffProfile) => {
    setSelectedStaff(staff);
    setOverrideDialogOpen(true);
  };

  const filteredStaff = staffProfiles.filter(staff =>
    staff.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.wc_id_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.job_title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getModulesByCategory = () => {
    const grouped: Record<string, WcModule[]> = {};
    modules.forEach(mod => {
      const cat = mod.category || 'other';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(mod);
    });
    return grouped;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading staff access data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <Helmet>
        <title>Staff Access Manager | WorkCentral Super Admin</title>
      </Helmet>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            Staff Access Manager
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage departments, roles, and module access for WorkCentral staff
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-sm">
            {staffProfiles.length} Staff Members
          </Badge>
          <Badge variant="outline" className="text-sm">
            {departments.length} Departments
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="staff" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Staff Directory
          </TabsTrigger>
          <TabsTrigger value="departments" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Departments
          </TabsTrigger>
          <TabsTrigger value="modules" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Module Access
          </TabsTrigger>
          <TabsTrigger value="audit" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            Audit Log
          </TabsTrigger>
        </TabsList>

        {/* Staff Directory Tab */}
        <TabsContent value="staff">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Staff Directory</CardTitle>
                  <CardDescription>View and manage staff access permissions</CardDescription>
                </div>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search staff..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>WC ID</TableHead>
                    <TableHead>Job Title</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStaff.map((staff) => {
                    const role = getStaffRole(staff.user_id);
                    const isExecutive = ['CEO', 'COO'].includes(role || '');
                    
                    return (
                      <TableRow key={staff.id}>
                        <TableCell className="font-medium">
                          {staff.full_name}
                          {isExecutive && (
                            <Badge variant="destructive" className="ml-2 text-xs">
                              Full Access
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {staff.wc_id_number || '-'}
                        </TableCell>
                        <TableCell>{staff.job_title || '-'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {getDepartmentName(staff.department_id)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {role ? (
                            <Badge variant={getRoleBadgeColor(role)}>
                              {STAFF_ROLES.find(r => r.key === role)?.label || role}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">No role</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="capitalize">
                            {staff.employment_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => openEditDialog(staff)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => openOverrideDialog(staff)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              
              {filteredStaff.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No staff members found
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Departments Tab */}
        <TabsContent value="departments">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept) => {
              const staffCount = staffProfiles.filter(s => s.department_id === dept.id).length;
              const deptModules = modules.filter(m => m.category === dept.code.toLowerCase());
              
              return (
                <Card key={dept.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{dept.name}</CardTitle>
                      <Badge variant="outline">{dept.code}</Badge>
                    </div>
                    <CardDescription>{dept.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Staff Members</span>
                        <Badge variant="secondary">{staffCount}</Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Modules Access</span>
                        <Badge variant="secondary">
                          {dept.code === 'EXEC' ? modules.length : deptModules.length}
                        </Badge>
                      </div>
                      {dept.code === 'EXEC' && (
                        <div className="flex items-center gap-2 text-amber-600 text-xs mt-2">
                          <AlertTriangle className="h-3 w-3" />
                          Full cross-functional access
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Module Access Tab */}
        <TabsContent value="modules">
          <Card>
            <CardHeader>
              <CardTitle>Module Permissions Matrix</CardTitle>
              <CardDescription>
                View which departments have access to which modules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                {Object.entries(getModulesByCategory()).map(([category, categoryModules]) => (
                  <div key={category} className="mb-6">
                    <h3 className="font-semibold text-lg capitalize mb-3 sticky top-0 bg-background py-2">
                      {category} Modules
                    </h3>
                    <div className="space-y-2">
                      {categoryModules.map((mod) => (
                        <div 
                          key={mod.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{mod.name}</p>
                            <p className="text-sm text-muted-foreground font-mono">{mod.key}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {departments
                              .filter(d => d.code === 'EXEC' || d.code.toLowerCase() === category)
                              .map((dept) => (
                                <Badge 
                                  key={dept.id}
                                  variant={dept.code === 'EXEC' ? 'destructive' : 'default'}
                                >
                                  {dept.code}
                                </Badge>
                              ))
                            }
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Log Tab */}
        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle>Access Audit Log</CardTitle>
              <CardDescription>
                Immutable record of all access changes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Actor</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-mono text-sm">
                        {new Date(log.created_at).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{log.action}</Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {log.actor_id.slice(0, 8)}...
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {log.target_user_id ? `${log.target_user_id.slice(0, 8)}...` : '-'}
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-sm">
                        {JSON.stringify(log.payload)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Department/Role Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Staff Access</DialogTitle>
            <DialogDescription>
              Assign department and role for {selectedStaff?.full_name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={editDepartment} onValueChange={setEditDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.code}>
                      {dept.name} ({dept.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                className="w-full mt-2" 
                variant="secondary"
                onClick={handleAssignDepartment}
                disabled={!editDepartment}
              >
                Assign Department
              </Button>
            </div>

            <div className="border-t pt-4 space-y-2">
              <Label>Staff Role</Label>
              <Select value={editRole} onValueChange={setEditRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {STAFF_ROLES.map((role) => (
                    <SelectItem key={role.key} value={role.key}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {['CEO', 'COO'].includes(editRole) && (
                <div className="flex items-center gap-2 text-amber-600 text-sm mt-2">
                  <AlertTriangle className="h-4 w-4" />
                  This role grants full cross-functional access
                </div>
              )}
              <Button 
                className="w-full mt-2"
                onClick={handleAssignRole}
                disabled={!editRole}
              >
                Assign Role
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Grant Override Dialog */}
      <Dialog open={overrideDialogOpen} onOpenChange={setOverrideDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Grant Module Override</DialogTitle>
            <DialogDescription>
              Grant cross-functional access to {selectedStaff?.full_name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Module</Label>
              <Select value={overrideModule} onValueChange={setOverrideModule}>
                <SelectTrigger>
                  <SelectValue placeholder="Select module" />
                </SelectTrigger>
                <SelectContent>
                  {modules.map((mod) => (
                    <SelectItem key={mod.id} value={mod.key}>
                      {mod.name} ({mod.key})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Permissions</Label>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(overrideActions).map(([action, enabled]) => (
                  <div key={action} className="flex items-center justify-between">
                    <Label className="capitalize">{action}</Label>
                    <Switch
                      checked={enabled}
                      onCheckedChange={(checked) => 
                        setOverrideActions(prev => ({ ...prev, [action]: checked }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Reason (required)</Label>
              <Textarea
                placeholder="Explain why this override is needed..."
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOverrideDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleGrantOverride}
              disabled={!overrideModule || !overrideReason}
            >
              Grant Override
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StaffAccessManager;
