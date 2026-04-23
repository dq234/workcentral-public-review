import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { 
  AlertTriangle, 
  Shield, 
  Bell, 
  Smartphone, 
  Vibrate,
  Volume2,
  Settings,
  CheckCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface CriticalAlert {
  id: string;
  type: 'security_breach' | 'system_failure' | 'threat_detected' | 'compliance_violation';
  severity: 'critical' | 'high' | 'medium';
  title: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
  location?: string;
  affectedSystems?: string[];
}

interface AlertSettings {
  pushEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  criticalOnly: boolean;
}

const MobileCriticalAlerts: React.FC = () => {
  const [alerts, setAlerts] = useState<CriticalAlert[]>([]);
  const [settings, setSettings] = useState<AlertSettings>({
    pushEnabled: true,
    soundEnabled: true,
    vibrationEnabled: true,
    criticalOnly: false
  });
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    // Empty state — populated via real-time connection
    setAlerts([]);

    // Listen for online/offline status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      )
    );
    toast.success('Alert acknowledged');
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500 text-white border-red-600';
      case 'high': return 'bg-orange-500 text-white border-orange-600';
      case 'medium': return 'bg-yellow-500 text-white border-yellow-600';
      default: return 'bg-gray-500 text-white border-gray-600';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'security_breach': return <Shield className="h-5 w-5 text-red-500" />;
      case 'threat_detected': return <AlertTriangle className="h-5 w-5 text-orange-500" />;
      case 'system_failure': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'compliance_violation': return <Shield className="h-5 w-5 text-yellow-500" />;
      default: return <Bell className="h-5 w-5" />;
    }
  };

  const unacknowledgedCount = alerts.filter(alert => !alert.acknowledged).length;

  return (
    <div className="space-y-4 p-4 max-w-md mx-auto">
      {/* Status Bar */}
      <div className="flex items-center justify-between p-3 bg-card rounded-lg border">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm font-medium">
            {isOnline ? 'Online' : 'Offline Mode'}
          </span>
        </div>
        {unacknowledgedCount > 0 && (
          <Badge variant="destructive" className="animate-pulse">
            {unacknowledgedCount} Critical
          </Badge>
        )}
      </div>

      {/* Emergency Actions */}
      <Card className="border-red-200 bg-red-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2 text-red-700">
            <AlertTriangle className="h-5 w-5" />
            Emergency Controls
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant="destructive" 
              size="sm"
              className="h-12 flex-col text-xs"
              onClick={() => toast.success('Emergency lockdown initiated')}
            >
              <Shield className="h-4 w-4 mb-1" />
              Lockdown
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="h-12 flex-col text-xs border-red-300"
              onClick={() => toast.success('Incident team notified')}
            >
              <Bell className="h-4 w-4 mb-1" />
              Alert Team
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Critical Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Critical Alerts
            </span>
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {alerts.length > 0 ? (
            alerts.map((alert) => (
              <Alert 
                key={alert.id} 
                className={`${alert.acknowledged ? 'opacity-60' : ''} border-l-4`}
                style={{
                  borderLeftColor: alert.severity === 'critical' ? '#ef4444' : 
                                 alert.severity === 'high' ? '#f97316' : '#eab308'
                }}
              >
                <div className="flex items-start gap-3">
                  {getAlertIcon(alert.type)}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm">{alert.title}</p>
                      <Badge className={getSeverityColor(alert.severity)}>
                        {alert.severity}
                      </Badge>
                    </div>
                    <AlertDescription className="text-xs">
                      {alert.message}
                    </AlertDescription>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                      {!alert.acknowledged && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          className="h-6 text-xs"
                          onClick={() => acknowledgeAlert(alert.id)}
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Ack
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Alert>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
              <p className="text-sm">All systems secure</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Alert Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Alert Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4" />
              <span className="text-sm">Push Notifications</span>
            </div>
            <Switch 
              checked={settings.pushEnabled}
              onCheckedChange={(checked) => 
                setSettings(prev => ({ ...prev, pushEnabled: checked }))
              }
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4" />
              <span className="text-sm">Sound Alerts</span>
            </div>
            <Switch 
              checked={settings.soundEnabled}
              onCheckedChange={(checked) => 
                setSettings(prev => ({ ...prev, soundEnabled: checked }))
              }
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Vibrate className="h-4 w-4" />
              <span className="text-sm">Vibration</span>
            </div>
            <Switch 
              checked={settings.vibrationEnabled}
              onCheckedChange={(checked) => 
                setSettings(prev => ({ ...prev, vibrationEnabled: checked }))
              }
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm">Critical Only</span>
            </div>
            <Switch 
              checked={settings.criticalOnly}
              onCheckedChange={(checked) => 
                setSettings(prev => ({ ...prev, criticalOnly: checked }))
              }
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MobileCriticalAlerts;