
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Shield, Key, Clock, AlertTriangle, Save } from 'lucide-react';
import { toast } from "sonner";

const SecuritySettings: React.FC = () => {
  const [settings, setSettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: 24,
    passwordExpiry: 90,
    maxLoginAttempts: 5,
    requireStrongPasswords: true,
    allowRememberMe: true,
    logSecurityEvents: true,
    emailSecurityAlerts: true,
    ipWhitelist: '',
    autoLockout: true,
    lockoutDuration: 30
  });

  const handleSave = () => {
    // In a real app, this would save to your backend
    console.log('Saving security settings:', settings);
    toast.success('Security settings saved successfully');
  };

  const handleReset = () => {
    setSettings({
      twoFactorAuth: false,
      sessionTimeout: 24,
      passwordExpiry: 90,
      maxLoginAttempts: 5,
      requireStrongPasswords: true,
      allowRememberMe: true,
      logSecurityEvents: true,
      emailSecurityAlerts: true,
      ipWhitelist: '',
      autoLockout: true,
      lockoutDuration: 30
    });
    toast.info('Security settings reset to defaults');
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6">
        {/* Authentication Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              Authentication Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="two-factor">Two-Factor Authentication</Label>
                <p className="text-sm text-muted-foreground">
                  Require 2FA for all user accounts
                </p>
              </div>
              <Switch
                id="two-factor"
                checked={settings.twoFactorAuth}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, twoFactorAuth: checked }))
                }
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="strong-passwords">Require Strong Passwords</Label>
                <p className="text-sm text-muted-foreground">
                  Enforce password complexity requirements
                </p>
              </div>
              <Switch
                id="strong-passwords"
                checked={settings.requireStrongPasswords}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, requireStrongPasswords: checked }))
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="password-expiry">Password Expiry (days)</Label>
                <Input
                  id="password-expiry"
                  type="number"
                  value={settings.passwordExpiry}
                  onChange={(e) => 
                    setSettings(prev => ({ ...prev, passwordExpiry: parseInt(e.target.value) }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="max-attempts">Max Login Attempts</Label>
                <Input
                  id="max-attempts"
                  type="number"
                  value={settings.maxLoginAttempts}
                  onChange={(e) => 
                    setSettings(prev => ({ ...prev, maxLoginAttempts: parseInt(e.target.value) }))
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Session Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Session Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="session-timeout">Session Timeout (hours)</Label>
              <Select 
                value={settings.sessionTimeout.toString()}
                onValueChange={(value) => 
                  setSettings(prev => ({ ...prev, sessionTimeout: parseInt(value) }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 hour</SelectItem>
                  <SelectItem value="8">8 hours</SelectItem>
                  <SelectItem value="24">24 hours</SelectItem>
                  <SelectItem value="72">72 hours</SelectItem>
                  <SelectItem value="168">1 week</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="remember-me">Allow "Remember Me"</Label>
                <p className="text-sm text-muted-foreground">
                  Let users stay logged in for extended periods
                </p>
              </div>
              <Switch
                id="remember-me"
                checked={settings.allowRememberMe}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, allowRememberMe: checked }))
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="auto-lockout">Auto Lockout</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically lock accounts after failed attempts
                </p>
              </div>
              <Switch
                id="auto-lockout"
                checked={settings.autoLockout}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, autoLockout: checked }))
                }
              />
            </div>

            {settings.autoLockout && (
              <div>
                <Label htmlFor="lockout-duration">Lockout Duration (minutes)</Label>
                <Input
                  id="lockout-duration"
                  type="number"
                  value={settings.lockoutDuration}
                  onChange={(e) => 
                    setSettings(prev => ({ ...prev, lockoutDuration: parseInt(e.target.value) }))
                  }
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Security Monitoring */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security Monitoring
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="log-events">Log Security Events</Label>
                <p className="text-sm text-muted-foreground">
                  Record all security-related activities
                </p>
              </div>
              <Switch
                id="log-events"
                checked={settings.logSecurityEvents}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, logSecurityEvents: checked }))
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="email-alerts">Email Security Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Send email notifications for security events
                </p>
              </div>
              <Switch
                id="email-alerts"
                checked={settings.emailSecurityAlerts}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, emailSecurityAlerts: checked }))
                }
              />
            </div>

            <div>
              <Label htmlFor="ip-whitelist">IP Whitelist (Optional)</Label>
              <Input
                id="ip-whitelist"
                placeholder="192.168.1.1, 10.0.0.1"
                value={settings.ipWhitelist}
                onChange={(e) => 
                  setSettings(prev => ({ ...prev, ipWhitelist: e.target.value }))
                }
              />
              <p className="text-xs text-muted-foreground mt-1">
                Comma-separated list of allowed IP addresses. Leave blank to allow all IPs.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={handleReset}>
          Reset to Defaults
        </Button>
        <div className="flex gap-2">
          <Button variant="outline">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Test Configuration
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SecuritySettings;
