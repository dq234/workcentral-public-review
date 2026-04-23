import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  Fingerprint, 
  Key, 
  Lock, 
  Plus, 
  Trash2, 
  AlertTriangle,
  CheckCircle,
  Settings,
  Smartphone,
  Usb,
  Eye,
  EyeOff
} from 'lucide-react';
import { toast } from 'sonner';

interface SecurityCredential {
  id: string;
  credential_type: string;
  display_name: string | null;
  is_active: boolean;
  last_used: string | null;
  created_at: string;
}

interface BiometricSettings {
  enabled: boolean;
  preferred_method: string | null;
  fallback_enabled: boolean;
  timeout_seconds: number;
  max_attempts: number;
}

interface HardwareKey {
  id: string;
  key_name: string;
  key_type: string;
  is_primary: boolean;
  is_active: boolean;
  last_used: string | null;
  registered_at: string;
}

export const AdvancedSecurityDashboard: React.FC = () => {
  const [credentials, setCredentials] = useState<SecurityCredential[]>([]);
  const [biometricSettings, setBiometricSettings] = useState<BiometricSettings | null>(null);
  const [hardwareKeys, setHardwareKeys] = useState<HardwareKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [biometricSupported, setBiometricSupported] = useState(false);
  const [webAuthnSupported, setWebAuthnSupported] = useState(false);

  useEffect(() => {
    checkBrowserSupport();
    loadSecurityData();
  }, []);

  const checkBrowserSupport = () => {
    // Check for WebAuthn/FIDO2 support
    setWebAuthnSupported(
      typeof window !== 'undefined' &&
      'credentials' in navigator &&
      'create' in navigator.credentials &&
      'get' in navigator.credentials
    );

    // Check for biometric authentication support
    const checkBiometricSupport = async () => {
      if (webAuthnSupported && typeof PublicKeyCredential !== 'undefined') {
        try {
          const platformAvailable = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
          const conditionalAvailable = await PublicKeyCredential.isConditionalMediationAvailable();
          setBiometricSupported(platformAvailable && conditionalAvailable);
        } catch (error) {
          setBiometricSupported(false);
        }
      } else {
        setBiometricSupported(false);
      }
    };
    
    checkBiometricSupport();
  };

  const loadSecurityData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load security credentials
      const { data: credentialsData } = await supabase
        .from('security_credentials')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      // Load biometric settings
      const { data: biometricData } = await supabase
        .from('biometric_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      // Load hardware keys
      const { data: keysData } = await supabase
        .from('hardware_keys')
        .select('*')
        .eq('user_id', user.id)
        .order('registered_at', { ascending: false });

      setCredentials(credentialsData || []);
      setBiometricSettings(biometricData || {
        enabled: false,
        preferred_method: null,
        fallback_enabled: true,
        timeout_seconds: 30,
        max_attempts: 3
      });
      setHardwareKeys(keysData || []);
    } catch (error) {
      console.error('Error loading security data:', error);
      toast.error('Failed to load security settings');
    } finally {
      setLoading(false);
    }
  };

  const enableBiometricAuth = async () => {
    if (!biometricSupported) {
      toast.error('Biometric authentication is not supported on this device');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Check if platform authenticator is available
      const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      if (!available) {
        toast.error('No biometric authenticator available on this device');
        return;
      }

      // Create credential options
      const credentialCreationOptions: CredentialCreationOptions = {
        publicKey: {
          challenge: new Uint8Array(32),
          rp: {
            name: "WorkCentral",
            id: window.location.hostname,
          },
          user: {
            id: new TextEncoder().encode(user.id),
            name: user.email || 'user',
            displayName: user.email || 'user',
          },
          pubKeyCredParams: [{alg: -7, type: "public-key"}],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required"
          },
          timeout: 60000,
          attestation: "direct"
        }
      };

      const credential = await navigator.credentials.create(credentialCreationOptions) as PublicKeyCredential;
      
      if (credential) {
        // Store the credential
        const response = credential.response as AuthenticatorAttestationResponse;
        
        const { error } = await supabase
          .from('webauthn_credentials')
          .insert([{
            user_id: user.id,
            credential_id: credential.id,
            public_key: btoa(String.fromCharCode(...new Uint8Array(await response.getPublicKey()))),
            device_type: 'platform',
            display_name: 'Biometric Authentication'
          }]);

        if (error) throw error;

        // Enable biometric settings
        await supabase
          .from('biometric_settings')
          .upsert([{
            user_id: user.id,
            enabled: true,
            preferred_method: 'any',
            fallback_enabled: true
          }]);

        toast.success('Biometric authentication enabled successfully');
        loadSecurityData();
      }
    } catch (error) {
      console.error('Error enabling biometric auth:', error);
      toast.error('Failed to enable biometric authentication');
    }
  };

  const registerHardwareKey = async () => {
    if (!webAuthnSupported) {
      toast.error('WebAuthn is not supported on this browser');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const credentialCreationOptions: CredentialCreationOptions = {
        publicKey: {
          challenge: new Uint8Array(32),
          rp: {
            name: "WorkCentral",
            id: window.location.hostname,
          },
          user: {
            id: new TextEncoder().encode(user.id),
            name: user.email || 'user',
            displayName: user.email || 'user',
          },
          pubKeyCredParams: [{alg: -7, type: "public-key"}],
          authenticatorSelection: {
            authenticatorAttachment: "cross-platform",
            userVerification: "discouraged"
          },
          timeout: 60000,
          attestation: "direct"
        }
      };

      const credential = await navigator.credentials.create(credentialCreationOptions) as PublicKeyCredential;
      
      if (credential) {
        const response = credential.response as AuthenticatorAttestationResponse;
        
        const { error } = await supabase
          .from('hardware_keys')
          .insert([{
            user_id: user.id,
            key_name: `Security Key - ${new Date().toLocaleDateString()}`,
            key_type: 'fido2',
            credential_id: credential.id,
            public_key: btoa(String.fromCharCode(...new Uint8Array(await response.getPublicKey()))),
            is_primary: hardwareKeys.length === 0
          }]);

        if (error) throw error;

        toast.success('Hardware security key registered successfully');
        loadSecurityData();
      }
    } catch (error) {
      console.error('Error registering hardware key:', error);
      toast.error('Failed to register hardware security key');
    }
  };

  const removeCredential = async (credentialId: string, type: 'biometric' | 'hardware_key') => {
    try {
      if (type === 'biometric') {
        await supabase
          .from('webauthn_credentials')
          .delete()
          .eq('id', credentialId);

        await supabase
          .from('biometric_settings')
          .update({ enabled: false })
          .eq('user_id', (await supabase.auth.getUser()).data.user?.id);
      } else {
        await supabase
          .from('hardware_keys')
          .delete()
          .eq('id', credentialId);
      }

      toast.success('Security credential removed successfully');
      loadSecurityData();
    } catch (error) {
      console.error('Error removing credential:', error);
      toast.error('Failed to remove security credential');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          Advanced Security
        </h1>
        <p className="text-lg text-muted-foreground">
          Biometric authentication, hardware keys, and advanced encryption
        </p>
      </div>

      {/* Browser Support Alerts */}
      <div className="space-y-3">
        {!webAuthnSupported && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              WebAuthn is not supported in this browser. Hardware keys and some biometric features may not work.
            </AlertDescription>
          </Alert>
        )}
        {!biometricSupported && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Biometric authentication is not available on this device or browser.
            </AlertDescription>
          </Alert>
        )}
      </div>

      <Tabs defaultValue="biometric" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="biometric">Biometric Auth</TabsTrigger>
          <TabsTrigger value="hardware">Hardware Keys</TabsTrigger>
          <TabsTrigger value="encryption">Encryption</TabsTrigger>
          <TabsTrigger value="audit">Security Audit</TabsTrigger>
        </TabsList>

        {/* Biometric Authentication Tab */}
        <TabsContent value="biometric" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Fingerprint className="h-5 w-5" />
                Biometric Authentication
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Enable Biometric Login</h3>
                  <p className="text-sm text-muted-foreground">
                    Use fingerprint, face recognition, or other biometric methods to sign in
                  </p>
                </div>
                <Badge variant={biometricSettings?.enabled ? "default" : "secondary"}>
                  {biometricSettings?.enabled ? "Enabled" : "Disabled"}
                </Badge>
              </div>

              {biometricSettings?.enabled ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Smartphone className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium">Platform Authenticator</p>
                        <p className="text-sm text-muted-foreground">
                          Last used: {biometricSettings.enabled ? 'Recently' : 'Never'}
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => removeCredential('biometric', 'biometric')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Timeout:</span> {biometricSettings.timeout_seconds}s
                    </div>
                    <div>
                      <span className="font-medium">Max Attempts:</span> {biometricSettings.max_attempts}
                    </div>
                  </div>
                </div>
              ) : (
                <Button 
                  onClick={enableBiometricAuth}
                  disabled={!biometricSupported}
                  className="w-full"
                >
                  <Fingerprint className="h-4 w-4 mr-2" />
                  Enable Biometric Authentication
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hardware Keys Tab */}
        <TabsContent value="hardware" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                Hardware Security Keys
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Registered Security Keys</h3>
                  <p className="text-sm text-muted-foreground">
                    Hardware keys provide the highest level of security for your account
                  </p>
                </div>
                <Button 
                  onClick={registerHardwareKey}
                  disabled={!webAuthnSupported}
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Key
                </Button>
              </div>

              {hardwareKeys.length > 0 ? (
                <div className="space-y-3">
                  {hardwareKeys.map((key) => (
                    <div key={key.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Usb className="h-5 w-5 text-blue-600" />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{key.key_name}</p>
                            {key.is_primary && (
                              <Badge variant="default" className="text-xs">Primary</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {key.key_type.toUpperCase()} • Last used: {
                              key.last_used 
                                ? new Date(key.last_used).toLocaleDateString()
                                : 'Never'
                            }
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => removeCredential(key.id, 'hardware_key')}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Key className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">No Hardware Keys Registered</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Add a hardware security key for enhanced account protection
                  </p>
                  <Button 
                    onClick={registerHardwareKey}
                    disabled={!webAuthnSupported}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Register Your First Key
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Encryption Tab */}
        <TabsContent value="encryption" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Advanced Encryption
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">End-to-End Encryption</h3>
                    <p className="text-sm text-muted-foreground">
                      Encrypt sensitive data with your personal encryption key
                    </p>
                  </div>
                  <Badge variant="secondary">In Development</Badge>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Zero-Knowledge Architecture</h3>
                    <p className="text-sm text-muted-foreground">
                      Your data is encrypted before it leaves your device
                    </p>
                  </div>
                  <Badge variant="secondary">In Development</Badge>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Key Rotation</h3>
                    <p className="text-sm text-muted-foreground">
                      Automatically rotate encryption keys for enhanced security
                    </p>
                  </div>
                  <Badge variant="secondary">In Development</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Audit Tab */}
        <TabsContent value="audit" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Security Audit Trail
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Settings className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">Security Audit Dashboard</h3>
                <p className="text-sm text-muted-foreground">
                  Track all security events and authentication attempts
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Security Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Security Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3 p-3 border rounded-lg">
              <div className={`p-2 rounded-full ${biometricSettings?.enabled ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
                <Fingerprint className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold">Biometric Auth</p>
                <p className="text-sm text-muted-foreground">
                  {biometricSettings?.enabled ? 'Active' : 'Inactive'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 border rounded-lg">
              <div className={`p-2 rounded-full ${hardwareKeys.length > 0 ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                <Key className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold">Hardware Keys</p>
                <p className="text-sm text-muted-foreground">
                  {hardwareKeys.length} registered
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 border rounded-lg">
              <div className="p-2 rounded-full bg-gray-100 text-gray-600">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold">Encryption</p>
                <p className="text-sm text-muted-foreground">
                  In Development
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};