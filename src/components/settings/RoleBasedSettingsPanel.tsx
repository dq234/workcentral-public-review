import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useUnifiedSettings, SettingsCategory } from '@/hooks/settings/useUnifiedSettings';
import { Shield, Lock, Eye, EyeOff, Settings2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';

interface RoleBasedSettingsPanelProps {
  category: SettingsCategory;
  workspaceId?: string;
  title?: string;
  description?: string;
}

export const RoleBasedSettingsPanel: React.FC<RoleBasedSettingsPanelProps> = ({
  category,
  workspaceId,
  title,
  description
}) => {
  const { user } = useAuth();
  const { appRole } = useUnifiedRoleAccess();
  const {
    settings,
    isLoading,
    updateSetting,
    canViewSettings,
    canCreateSettings,
    canUpdateSettings,
    canDeleteSettings,
    getSetting
  } = useUnifiedSettings(category, workspaceId);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            <span className="text-sm text-muted-foreground">Loading settings...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!canViewSettings) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-2 text-muted-foreground">
            <EyeOff className="h-4 w-4" />
            <span className="text-sm">You don't have permission to view these settings.</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleSettingChange = (key: string, value: any) => {
    if (!canUpdateSettings) {
      return;
    }
    updateSetting({ settingKey: key, value });
  };

  const getPermissionIcon = () => {
    if (canUpdateSettings) return <Settings2 className="h-4 w-4 text-green-600" />;
    if (canViewSettings) return <Eye className="h-4 w-4 text-blue-600" />;
    return <Lock className="h-4 w-4 text-red-600" />;
  };

  const getPermissionLevel = () => {
    if (canDeleteSettings) return 'Full Access';
    if (canUpdateSettings) return 'Edit Access';
    if (canViewSettings) return 'View Only';
    return 'No Access';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>{title || `${category} Settings`}</span>
            </CardTitle>
            {description && (
              <CardDescription className="mt-1">{description}</CardDescription>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {getPermissionIcon()}
            <Badge variant="outline">{getPermissionLevel()}</Badge>
            <Badge variant="secondary">{appRole}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Permission Status */}
        <div className="bg-muted/50 p-4 rounded-lg">
          <h4 className="text-sm font-medium mb-2">Your Permissions</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
            <div className={`flex items-center space-x-1 ${canViewSettings ? 'text-green-600' : 'text-red-600'}`}>
              <Eye className="h-3 w-3" />
              <span>View</span>
            </div>
            <div className={`flex items-center space-x-1 ${canCreateSettings ? 'text-green-600' : 'text-red-600'}`}>
              <Settings2 className="h-3 w-3" />
              <span>Create</span>
            </div>
            <div className={`flex items-center space-x-1 ${canUpdateSettings ? 'text-green-600' : 'text-red-600'}`}>
              <Settings2 className="h-3 w-3" />
              <span>Update</span>
            </div>
            <div className={`flex items-center space-x-1 ${canDeleteSettings ? 'text-green-600' : 'text-red-600'}`}>
              <Settings2 className="h-3 w-3" />
              <span>Delete</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Settings List */}
        {settings && settings.length > 0 ? (
          <div className="space-y-4">
            {settings.map((setting) => (
              <div key={setting.id} className="space-y-2">
                <Label htmlFor={setting.setting_key} className="capitalize">
                  {setting.setting_key.replace(/_/g, ' ')}
                </Label>
                {typeof setting.setting_value === 'boolean' ? (
                  <div className="flex items-center space-x-2">
                    <Switch
                      id={setting.setting_key}
                      checked={setting.setting_value}
                      onCheckedChange={(checked) => handleSettingChange(setting.setting_key, checked)}
                      disabled={!canUpdateSettings}
                    />
                    <span className="text-sm text-muted-foreground">
                      {setting.setting_value ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                ) : (
                  <Input
                    id={setting.setting_key}
                    value={setting.setting_value || ''}
                    onChange={(e) => handleSettingChange(setting.setting_key, e.target.value)}
                    disabled={!canUpdateSettings}
                    placeholder={`Enter ${setting.setting_key.replace(/_/g, ' ')}`}
                  />
                )}
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="text-xs">
                    {setting.scope}
                  </Badge>
                  {setting.is_encrypted && (
                    <Badge variant="outline" className="text-xs">
                      <Lock className="h-2 w-2 mr-1" />
                      Encrypted
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Settings2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No settings found for this category.</p>
            {canCreateSettings && (
              <Button variant="outline" size="sm" className="mt-2">
                Create First Setting
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};