import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { Shield, Crown, Users, UserCheck, User } from 'lucide-react';
import type { RoleHierarchy } from '@/hooks/useRoleManagement';

const RoleHierarchyVisualizer: React.FC = () => {
  const [hierarchy, setHierarchy] = useState<RoleHierarchy[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRoleHierarchy = async () => {
    try {
      // Simulate API call with mock data
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Empty state — populated when data source is connected
      setHierarchy([]);
    } catch (error) {
      console.error('Error fetching role hierarchy:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoleHierarchy();
  }, []);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <Crown className="w-5 h-5 text-purple-500" />;
      case 'admin':
        return <Shield className="w-5 h-5 text-blue-500" />;
      case 'manager':
        return <Users className="w-5 h-5 text-green-500" />;
      case 'member':
        return <UserCheck className="w-5 h-5 text-yellow-500" />;
      case 'trial':
        return <User className="w-5 h-5 text-gray-500" />;
      default:
        return <User className="w-5 h-5" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'admin':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'manager':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'member':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'trial':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const renderRoleNode = (role: string, level: number) => {
    return (
      <div 
        className={`
          p-4 rounded-lg border-2 ${getRoleColor(role)}
          flex items-center gap-3 min-w-[200px]
        `}
        style={{ marginLeft: `${level * 60}px` }}
      >
        {getRoleIcon(role)}
        <div>
          <div className="font-semibold">
            {role.replace('_', ' ').toUpperCase()}
          </div>
          <div className="text-xs opacity-75">
            Level {level + 1}
          </div>
        </div>
      </div>
    );
  };

  const buildHierarchyTree = () => {
    const rolesByLevel: { [key: number]: string[] } = {};
    const processedRoles = new Set<string>();

    // Group roles by hierarchy level
    hierarchy.forEach(item => {
      if (!rolesByLevel[item.hierarchy_level]) {
        rolesByLevel[item.hierarchy_level] = [];
      }
      
      // Add parent role if not already processed
      if (!processedRoles.has(item.parent_role)) {
        rolesByLevel[item.hierarchy_level - 1] = rolesByLevel[item.hierarchy_level - 1] || [];
        if (!rolesByLevel[item.hierarchy_level - 1].includes(item.parent_role)) {
          rolesByLevel[item.hierarchy_level - 1].push(item.parent_role);
        }
        processedRoles.add(item.parent_role);
      }
      
      // Add child role
      if (!rolesByLevel[item.hierarchy_level].includes(item.child_role)) {
        rolesByLevel[item.hierarchy_level].push(item.child_role);
      }
      processedRoles.add(item.child_role);
    });

    return rolesByLevel;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  const hierarchyTree = buildHierarchyTree();
  const maxLevel = Math.max(...Object.keys(hierarchyTree).map(Number));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Role Hierarchy</h2>
        <p className="text-muted-foreground">
          Visual representation of the role hierarchy and permissions inheritance
        </p>
      </div>

      {/* Hierarchy Visualization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Role Hierarchy Tree
          </CardTitle>
          <CardDescription>
            Roles are organized in a hierarchical structure with inheritance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {Object.entries(hierarchyTree)
              .sort(([a], [b]) => Number(a) - Number(b))
              .map(([level, roles]) => (
                <div key={level} className="space-y-3">
                  <div className="text-sm font-medium text-muted-foreground">
                    Level {Number(level) + 1}
                  </div>
                  <div className="space-y-3">
                    {roles.map(role => renderRoleNode(role, Number(level)))}
                  </div>
                  {Number(level) < maxLevel && (
                    <div className="flex items-center gap-2 ml-8">
                      <div className="w-px h-6 bg-border"></div>
                      <div className="text-xs text-muted-foreground">inherits from</div>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Hierarchy Details */}
      <Card>
        <CardHeader>
          <CardTitle>Hierarchy Rules</CardTitle>
          <CardDescription>
            Understanding role inheritance and permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {hierarchy.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {getRoleIcon(item.parent_role)}
                    <span className="font-medium">
                      {item.parent_role.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <span className="text-muted-foreground">→</span>
                  <div className="flex items-center gap-2">
                    {getRoleIcon(item.child_role)}
                    <span className="font-medium">
                      {item.child_role.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    Level {item.hierarchy_level}
                  </Badge>
                  {item.inherits_permissions && (
                    <Badge variant="default">
                      Inherits Permissions
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Permission Inheritance Info */}
      <Card>
        <CardHeader>
          <CardTitle>Permission Inheritance</CardTitle>
          <CardDescription>
            How permissions flow through the role hierarchy
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold">Inheritance Rules</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <Crown className="w-4 h-4 text-purple-500 mt-0.5" />
                  <span><strong>Super Admin:</strong> Full system access, can manage all roles</span>
                </li>
                <li className="flex items-start gap-2">
                  <Shield className="w-4 h-4 text-blue-500 mt-0.5" />
                  <span><strong>Admin:</strong> Can manage users and system settings</span>
                </li>
                <li className="flex items-start gap-2">
                  <Users className="w-4 h-4 text-green-500 mt-0.5" />
                  <span><strong>Manager:</strong> Can manage team members and projects</span>
                </li>
                <li className="flex items-start gap-2">
                  <UserCheck className="w-4 h-4 text-yellow-500 mt-0.5" />
                  <span><strong>Member:</strong> Standard user access to features</span>
                </li>
                <li className="flex items-start gap-2">
                  <User className="w-4 h-4 text-gray-500 mt-0.5" />
                  <span><strong>Trial:</strong> Limited access during trial period</span>
                </li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold">Key Principles</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Higher roles inherit all permissions from lower roles</li>
                <li>• Role assignments are permanent until explicitly changed</li>
                <li>• Users can only have one primary role at a time</li>
                <li>• Role changes require approval workflow</li>
                <li>• All role changes are logged for audit purposes</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RoleHierarchyVisualizer;