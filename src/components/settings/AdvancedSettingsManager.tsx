import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RoleBasedSettingsPanel } from './RoleBasedSettingsPanel';
import { SettingsCategory } from '@/hooks/settings/useUnifiedSettings';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { Badge } from '@/components/ui/badge';
import { Shield, Users, Building, CreditCard, UserCheck, Lock, Megaphone, Globe } from 'lucide-react';

const settingsCategories: Array<{
  key: SettingsCategory;
  label: string;
  description: string;
  icon: React.ReactNode;
  minRole?: string;
}> = [
  {
    key: 'personal',
    label: 'Personal',
    description: 'Your personal preferences and account settings',
    icon: <UserCheck className="h-4 w-4" />,
  },
  {
    key: 'workspace',
    label: 'Workspace',
    description: 'Workspace-specific settings and configurations',
    icon: <Building className="h-4 w-4" />,
    minRole: 'manager',
  },
  {
    key: 'security',
    label: 'Security',
    description: 'Security policies and access controls',
    icon: <Lock className="h-4 w-4" />,
    minRole: 'admin',
  },
  {
    key: 'billing',
    label: 'Billing',
    description: 'Payment methods and subscription management',
    icon: <CreditCard className="h-4 w-4" />,
    minRole: 'admin',
  },
  {
    key: 'hr',
    label: 'HR',
    description: 'Human resources and employee management',
    icon: <Users className="h-4 w-4" />,
    minRole: 'admin',
  },
  {
    key: 'marketing',
    label: 'Marketing',
    description: 'Marketing campaigns and customer engagement',
    icon: <Megaphone className="h-4 w-4" />,
    minRole: 'manager',
  },
  {
    key: 'integrations',
    label: 'Integrations',
    description: 'Third-party services and API configurations',
    icon: <Globe className="h-4 w-4" />,
    minRole: 'admin',
  },
];

export const AdvancedSettingsManager: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const { appRole, hasRole } = useUnifiedRoleAccess();
  const [activeCategory, setActiveCategory] = useState<SettingsCategory>('personal');

  const getAccessibleCategories = () => {
    return settingsCategories.filter(category => {
      if (!category.minRole) return true;
      return hasRole(category.minRole as any);
    });
  };

  const accessibleCategories = getAccessibleCategories();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center space-x-2">
            <Shield className="h-6 w-6" />
            <span>Advanced Settings</span>
          </h2>
          <p className="text-muted-foreground">
            Manage settings with role-based permissions and access controls
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">Role: {appRole}</Badge>
          {activeWorkspace && (
            <Badge variant="secondary">Workspace: {activeWorkspace.name}</Badge>
          )}
        </div>
      </div>

      <Tabs value={activeCategory} onValueChange={(value) => setActiveCategory(value as SettingsCategory)}>
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {accessibleCategories.map((category) => (
            <TabsTrigger 
              key={category.key} 
              value={category.key}
              className="flex items-center space-x-1"
            >
              {category.icon}
              <span className="hidden sm:inline">{category.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {accessibleCategories.map((category) => (
          <TabsContent key={category.key} value={category.key} className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  {category.icon}
                  <span>{category.label} Settings</span>
                </CardTitle>
                <CardDescription>{category.description}</CardDescription>
              </CardHeader>
            </Card>

            <RoleBasedSettingsPanel
              category={category.key}
              workspaceId={activeWorkspace?.id}
              title={`${category.label} Configuration`}
              description={`Manage ${category.label.toLowerCase()} settings with role-based access`}
            />
          </TabsContent>
        ))}
      </Tabs>

      {/* Access Denied for Restricted Categories */}
      {settingsCategories.length > accessibleCategories.length && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800 flex items-center space-x-2">
              <Lock className="h-5 w-5" />
              <span>Restricted Access</span>
            </CardTitle>
            <CardDescription className="text-orange-700">
              Some settings categories require elevated permissions. Contact your administrator to access:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {settingsCategories
                .filter(cat => cat.minRole && !hasRole(cat.minRole as any))
                .map((category) => (
                  <Badge key={category.key} variant="outline" className="text-orange-600 border-orange-300">
                    {category.icon}
                    <span className="ml-1">{category.label}</span>
                    <span className="ml-2 text-xs">({category.minRole}+)</span>
                  </Badge>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};