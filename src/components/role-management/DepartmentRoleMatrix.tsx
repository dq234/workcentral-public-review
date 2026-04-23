import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  Shield, 
  Settings,
  Building,
  UserCheck,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { useDepartmentRouting, type InternalTeamRole } from '@/hooks/useDepartmentRouting';

interface DepartmentAccess {
  departmentId: string;
  departmentName: string;
  requiredRoles: InternalTeamRole[];
  currentUsers: {
    userId: string;
    userName: string;
    email: string;
    roles: InternalTeamRole[];
    accessLevel: 'full' | 'read_only' | 'restricted' | 'none';
  }[];
  permissions: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
    approve: boolean;
  };
}

const DepartmentRoleMatrix: React.FC = () => {
  const { departments } = useDepartmentRouting();
  const [departmentAccess, setDepartmentAccess] = useState<DepartmentAccess[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');

  useEffect(() => {
    loadDepartmentMatrix();
  }, []);

  const loadDepartmentMatrix = async () => {
    setIsLoading(true);
    try {
      // Derive department access from real departments prop — no fake users
      const derivedAccess: DepartmentAccess[] = departments.map(dept => ({
        departmentId: dept.id,
        departmentName: dept.name,
        requiredRoles: dept.requiredRoles,
        currentUsers: [],
        permissions: {
          create: true,
          read: true,
          update: true,
          delete: dept.id === 'executive',
          approve: dept.id === 'executive' || dept.id === 'finance'
        }
      }));

      setDepartmentAccess(derivedAccess);
      if (derivedAccess.length > 0) {
        setSelectedDepartment(derivedAccess[0].departmentId);
      }
    } catch (error) {
      console.error('Error loading department matrix:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getAccessLevelColor = (level: string) => {
    switch (level) {
      case 'full': return 'default';
      case 'read_only': return 'secondary';
      case 'restricted': return 'destructive';
      case 'none': return 'outline';
      default: return 'outline';
    }
  };

  const getAccessLevelIcon = (level: string) => {
    switch (level) {
      case 'full': return <Unlock className="h-4 w-4 text-green-500" />;
      case 'read_only': return <UserCheck className="h-4 w-4 text-yellow-500" />;
      case 'restricted': return <Lock className="h-4 w-4 text-orange-500" />;
      case 'none': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Shield className="h-4 w-4" />;
    }
  };

  const selectedDepartmentData = departmentAccess.find(d => d.departmentId === selectedDepartment);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading department access matrix...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Department Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Departments</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{departments.length}</div>
            <p className="text-xs text-muted-foreground">
              Active departments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {departmentAccess.reduce((sum, dept) => sum + dept.currentUsers.length, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all departments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Access Issues</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {departmentAccess.reduce((sum, dept) => 
                sum + dept.currentUsers.filter(u => u.accessLevel === 'restricted' || u.accessLevel === 'none').length, 0
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Users with access issues
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Department Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Department Access Matrix</CardTitle>
          <CardDescription>
            Review and manage user access across different departments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 flex-wrap mb-6">
            {departmentAccess.map((dept) => (
              <Button
                key={dept.departmentId}
                variant={selectedDepartment === dept.departmentId ? 'default' : 'outline'}
                onClick={() => setSelectedDepartment(dept.departmentId)}
                className="flex items-center gap-2"
              >
                <Building className="h-4 w-4" />
                {dept.departmentName}
                <Badge variant="secondary" className="ml-1">
                  {dept.currentUsers.length}
                </Badge>
              </Button>
            ))}
          </div>

          {selectedDepartmentData && (
            <Tabs defaultValue="users" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="users">Users & Access</TabsTrigger>
                <TabsTrigger value="permissions">Permissions</TabsTrigger>
                <TabsTrigger value="roles">Required Roles</TabsTrigger>
              </TabsList>

              <TabsContent value="users" className="space-y-4">
                <div className="space-y-3">
                  {selectedDepartmentData.currentUsers.map((user) => (
                    <Card key={user.userId}>
                      <CardContent className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                          {getAccessLevelIcon(user.accessLevel)}
                          <div>
                            <p className="font-medium">{user.userName}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="flex gap-1">
                            {user.roles.map((role, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {role.replace('_', ' ').toUpperCase()}
                              </Badge>
                            ))}
                          </div>
                          
                          <Badge variant={getAccessLevelColor(user.accessLevel) as any}>
                            {user.accessLevel.replace('_', ' ').toUpperCase()}
                          </Badge>
                          
                          <Button variant="outline" size="sm">
                            Edit Access
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="permissions" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Department Permissions</CardTitle>
                    <CardDescription>
                      Configure what actions users can perform in {selectedDepartmentData.departmentName}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {Object.entries(selectedDepartmentData.permissions).map(([permission, enabled]) => (
                      <div key={permission} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {enabled ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                          )}
                          <div>
                            <p className="font-medium capitalize">{permission}</p>
                            <p className="text-sm text-muted-foreground">
                              Allow users to {permission} data in this department
                            </p>
                          </div>
                        </div>
                        <Switch checked={enabled} />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="roles" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Required Roles</CardTitle>
                    <CardDescription>
                      Roles that can access {selectedDepartmentData.departmentName} department
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedDepartmentData.requiredRoles.map((role, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                          <Shield className="h-4 w-4 text-primary" />
                          <div>
                            <p className="font-medium">
                              {role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Can access all {selectedDepartmentData.departmentName.toLowerCase()} functions
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DepartmentRoleMatrix;