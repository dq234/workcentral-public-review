import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Fingerprint, 
  Settings, 
  Save, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  Shield,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

interface BiometricSettings {
  id?: string;
  user_id: string;
  enabled: boolean;
  preferred_method: string | null;
  fallback_enabled: boolean;
  timeout_seconds: number;
  max_attempts: number;
  settings: any;
}

interface BiometricCapabilities {
  available: boolean;
  methods: string[];
  platformAuthenticator: boolean;
  conditionalMediation: boolean;
}

export const BiometricAuthManager: React.FC = () => {
  const [settings, setSettings] = useState<BiometricSettings>({
    user_id: '',
    enabled: false,
    preferred_method: null,
    fallback_enabled: true,
    timeout_seconds: 30,
    max_attempts: 3,
    settings: {}
  });
  const [capabilities, setCapabilities] = useState<BiometricCapabilities>({
    available: false,
    methods: [],
    platformAuthenticator: false,
    conditionalMediation: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    checkCapabilities();
    loadSettings();
  }, []);

  const checkCapabilities = async () => {
    try {
      const capabilities: BiometricCapabilities = {
        available: false,
        methods: [],
        platformAuthenticator: false,
        conditionalMediation: false
      };

      // Check if WebAuthn is supported
      if (typeof window !== 'undefined' && 'credentials' in navigator) {
        capabilities.available = true;

        // Check for platform authenticator (biometric)
        if (typeof PublicKeyCredential !== 'undefined') {
          try {
            capabilities.platformAuthenticator = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
            
            if (PublicKeyCredential.isConditionalMediationAvailable) {
              capabilities.conditionalMediation = await PublicKeyCredential.isConditionalMediationAvailable();
            }
          } catch (error) {
            console.warn('Error checking platform authenticator:', error);
          }
        }

        // Detect available methods based on user agent
        const userAgent = navigator.userAgent.toLowerCase();
        if (userAgent.includes('iphone') || userAgent.includes('ipad')) {
          capabilities.methods.push('face', 'fingerprint');
        } else if (userAgent.includes('android')) {
          capabilities.methods.push('fingerprint', 'face');
        } else if (userAgent.includes('windows')) {
          capabilities.methods.push('fingerprint', 'face', 'iris');
        } else {
          capabilities.methods.push('fingerprint');
        }
      }

      setCapabilities(capabilities);
    } catch (error) {
      console.error('Error checking biometric capabilities:', error);
    }
  };

  const loadSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('biometric_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setSettings(data);
      } else {
        setSettings(prev => ({ ...prev, user_id: user.id }));
      }
    } catch (error) {
      console.error('Error loading biometric settings:', error);
      toast.error('Failed to load biometric settings');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const settingsData = {
        ...settings,
        user_id: user.id
      };

      const { error } = await supabase
        .from('biometric_settings')
        .upsert([settingsData]);

      if (error) throw error;

      toast.success('Biometric settings saved successfully');
    } catch (error) {
      console.error('Error saving biometric settings:', error);
      toast.error('Failed to save biometric settings');
    } finally {
      setSaving(false);
    }
  };

  const testBiometricAuth = async () => {
    if (!capabilities.platformAuthenticator) {
      toast.error('Biometric authentication not available');
      return;
    }

    setTesting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Create a test authentication request
      const credentialRequestOptions: CredentialRequestOptions = {
        publicKey: {
          challenge: new Uint8Array(32),
          timeout: settings.timeout_seconds * 1000,
          userVerification: 'required',
          allowCredentials: []
        }
      };

      const credential = await navigator.credentials.get(credentialRequestOptions);
      
      if (credential) {
        toast.success('Biometric authentication test successful');
        
        // Log the test event
        await supabase.functions.invoke('log-security-event', {
          body: {
            event_type: 'biometric_test',
            event_category: 'biometric',
            severity: 'low',
            result: 'success'
          }
        });
      }
    } catch (error) {
      console.error('Biometric test failed:', error);
      toast.error('Biometric authentication test failed');
      
      // Log the failed test
      await supabase.functions.invoke('log-security-event', {
        body: {
          event_type: 'biometric_test',
          event_category: 'biometric',
          severity: 'medium',
          result: 'failure'
        }
      });
    } finally {
      setTesting(false);
    }
  };

  const updateSetting = (key: keyof BiometricSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
          <Fingerprint className="h-6 w-6" />
          Biometric Authentication
        </h2>
        <p className="text-muted-foreground">
          Configure fingerprint, face recognition, and other biometric authentication methods
        </p>
      </div>

      {/* Capability Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Device Capabilities</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="font-medium">WebAuthn Support</span>
              <Badge variant={capabilities.available ? "default" : "secondary"}>
                {capabilities.available ? "Available" : "Not Available"}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="font-medium">Platform Authenticator</span>
              <Badge variant={capabilities.platformAuthenticator ? "default" : "secondary"}>
                {capabilities.platformAuthenticator ? "Available" : "Not Available"}
              </Badge>
            </div>
          </div>

          {capabilities.methods.length > 0 && (
            <div>
              <Label className="text-sm font-medium">Detected Methods:</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {capabilities.methods.map(method => (
                  <Badge key={method} variant="outline">
                    {method.charAt(0).toUpperCase() + method.slice(1)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {!capabilities.available && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Biometric authentication is not supported on this device or browser. 
                Please use a modern browser with WebAuthn support.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Settings Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Enable/Disable */}
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base font-medium">Enable Biometric Authentication</Label>
              <p className="text-sm text-muted-foreground">
                Allow signing in with biometric methods
              </p>
            </div>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(checked) => updateSetting('enabled', checked)}
              disabled={!capabilities.platformAuthenticator}
            />
          </div>

          {settings.enabled && (
            <>
              {/* Preferred Method */}
              <div className="space-y-2">
                <Label htmlFor="preferred-method">Preferred Method</Label>
                <Select
                  value={settings.preferred_method || 'any'}
                  onValueChange={(value) => updateSetting('preferred_method', value === 'any' ? null : value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select preferred method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Available</SelectItem>
                    {capabilities.methods.map(method => (
                      <SelectItem key={method} value={method}>
                        {method.charAt(0).toUpperCase() + method.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Timeout */}
              <div className="space-y-2">
                <Label htmlFor="timeout">Authentication Timeout (seconds)</Label>
                <Input
                  id="timeout"
                  type="number"
                  min="10"
                  max="120"
                  value={settings.timeout_seconds}
                  onChange={(e) => updateSetting('timeout_seconds', parseInt(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">
                  How long to wait for biometric authentication (10-120 seconds)
                </p>
              </div>

              {/* Max Attempts */}
              <div className="space-y-2">
                <Label htmlFor="max-attempts">Maximum Attempts</Label>
                <Input
                  id="max-attempts"
                  type="number"
                  min="1"
                  max="10"
                  value={settings.max_attempts}
                  onChange={(e) => updateSetting('max_attempts', parseInt(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">
                  Number of failed attempts before fallback (1-10)
                </p>
              </div>

              {/* Fallback */}
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base font-medium">Enable Fallback</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow password login if biometric fails
                  </p>
                </div>
                <Switch
                  checked={settings.fallback_enabled}
                  onCheckedChange={(checked) => updateSetting('fallback_enabled', checked)}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Test & Save */}
      {settings.enabled && capabilities.platformAuthenticator && (
        <Card>
          <CardHeader>
            <CardTitle>Test Authentication</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Test your biometric authentication to ensure it's working correctly.
            </p>
            
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={testBiometricAuth}
                disabled={testing}
                className="flex-1"
              >
                {testing ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Fingerprint className="h-4 w-4 mr-2" />
                )}
                Test Biometric Auth
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={saveSettings} disabled={saving}>
          {saving ? (
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Save Settings
        </Button>
      </div>
    </div>
  );
};