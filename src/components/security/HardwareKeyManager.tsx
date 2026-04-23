import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Key, 
  Plus, 
  Trash2, 
  Shield, 
  Usb, 
  Smartphone,
  AlertTriangle,
  CheckCircle,
  Settings,
  Edit,
  Star
} from 'lucide-react';
import { toast } from 'sonner';

interface HardwareKey {
  id: string;
  key_name: string;
  key_type: string;
  credential_id: string;
  is_primary: boolean;
  is_active: boolean;
  last_used: string | null;
  registered_at: string;
  manufacturer: string | null;
  model: string | null;
  metadata: any;
}

interface WebAuthnCredential {
  id: string;
  credential_id: string;
  device_type: string;
  transport: string[];
  display_name: string | null;
  last_used: string | null;
  created_at: string;
}

export const HardwareKeyManager: React.FC = () => {
  const [hardwareKeys, setHardwareKeys] = useState<HardwareKey[]>([]);
  const [webAuthnCredentials, setWebAuthnCredentials] = useState<WebAuthnCredential[]>([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [webAuthnSupported, setWebAuthnSupported] = useState(false);
  const [editingKey, setEditingKey] = useState<HardwareKey | null>(null);
  const [newKeyName, setNewKeyName] = useState('');

  useEffect(() => {
    checkWebAuthnSupport();
    loadHardwareKeys();
  }, []);

  const checkWebAuthnSupport = () => {
    const supported = typeof window !== 'undefined' &&
      'credentials' in navigator &&
      'create' in navigator.credentials &&
      'get' in navigator.credentials &&
      typeof PublicKeyCredential !== 'undefined';
    
    setWebAuthnSupported(supported);
  };

  const loadHardwareKeys = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load hardware keys
      const { data: keysData, error: keysError } = await supabase
        .from('hardware_keys')
        .select('*')
        .eq('user_id', user.id)
        .order('registered_at', { ascending: false });

      if (keysError) throw keysError;

      // Load WebAuthn credentials
      const { data: credentialsData, error: credentialsError } = await supabase
        .from('webauthn_credentials')
        .select('*')
        .eq('user_id', user.id)
        .eq('device_type', 'roaming')
        .order('created_at', { ascending: false });

      if (credentialsError) throw credentialsError;

      setHardwareKeys(keysData || []);
      setWebAuthnCredentials(credentialsData || []);
    } catch (error) {
      console.error('Error loading hardware keys:', error);
      toast.error('Failed to load hardware keys');
    } finally {
      setLoading(false);
    }
  };

  const registerNewKey = async () => {
    if (!webAuthnSupported) {
      toast.error('WebAuthn is not supported in this browser');
      return;
    }

    if (!newKeyName.trim()) {
      toast.error('Please enter a name for your security key');
      return;
    }

    setRegistering(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Generate a random challenge
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const credentialCreationOptions: CredentialCreationOptions = {
        publicKey: {
          challenge,
          rp: {
            name: "WorkCentral",
            id: window.location.hostname,
          },
          user: {
            id: new TextEncoder().encode(user.id),
            name: user.email || 'user',
            displayName: user.email || newKeyName,
          },
          pubKeyCredParams: [
            { alg: -7, type: "public-key" },   // ES256
            { alg: -257, type: "public-key" }, // RS256
          ],
          authenticatorSelection: {
            authenticatorAttachment: "cross-platform",
            userVerification: "discouraged",
            residentKey: "discouraged"
          },
          timeout: 60000,
          attestation: "direct"
        }
      };

      const credential = await navigator.credentials.create(credentialCreationOptions) as PublicKeyCredential;
      
      if (!credential) {
        throw new Error('Failed to create credential');
      }

      const response = credential.response as AuthenticatorAttestationResponse;
      const publicKeyBuffer = await response.getPublicKey();
      
      if (!publicKeyBuffer) {
        throw new Error('No public key received');
      }

      // Extract key information from attestation
      const attestationObject = response.attestationObject;
      const clientDataJSON = response.clientDataJSON;
      
      // Store in hardware_keys table
      const { error: keyError } = await supabase
        .from('hardware_keys')
        .insert([{
          user_id: user.id,
          key_name: newKeyName.trim(),
          key_type: 'fido2',
          credential_id: credential.id,
          public_key: btoa(String.fromCharCode(...new Uint8Array(publicKeyBuffer))),
          attestation_data: {
            attestationObject: btoa(String.fromCharCode(...new Uint8Array(attestationObject))),
            clientDataJSON: btoa(String.fromCharCode(...new Uint8Array(clientDataJSON)))
          },
          is_primary: hardwareKeys.length === 0
        }]);

      if (keyError) throw keyError;

      // Store in webauthn_credentials table
      const { error: credError } = await supabase
        .from('webauthn_credentials')
        .insert([{
          user_id: user.id,
          credential_id: credential.id,
          public_key: btoa(String.fromCharCode(...new Uint8Array(publicKeyBuffer))),
          device_type: 'roaming',
          display_name: newKeyName.trim(),
          transport: ['usb', 'nfc', 'ble']
        }]);

      if (credError) throw credError;

      toast.success('Hardware security key registered successfully');
      setNewKeyName('');
      loadHardwareKeys();
    } catch (error: any) {
      console.error('Error registering hardware key:', error);
      
      if (error.name === 'NotAllowedError') {
        toast.error('Registration was cancelled or timed out');
      } else if (error.name === 'NotSupportedError') {
        toast.error('This security key is not supported');
      } else if (error.name === 'SecurityError') {
        toast.error('Security error occurred during registration');
      } else {
        toast.error('Failed to register hardware security key');
      }
    } finally {
      setRegistering(false);
    }
  };

  const updateKeyName = async (keyId: string, newName: string) => {
    try {
      const { error } = await supabase
        .from('hardware_keys')
        .update({ key_name: newName })
        .eq('id', keyId);

      if (error) throw error;

      toast.success('Key name updated successfully');
      setEditingKey(null);
      loadHardwareKeys();
    } catch (error) {
      console.error('Error updating key name:', error);
      toast.error('Failed to update key name');
    }
  };

  const setPrimaryKey = async (keyId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Remove primary flag from all keys
      await supabase
        .from('hardware_keys')
        .update({ is_primary: false })
        .eq('user_id', user.id);

      // Set the selected key as primary
      const { error } = await supabase
        .from('hardware_keys')
        .update({ is_primary: true })
        .eq('id', keyId);

      if (error) throw error;

      toast.success('Primary key updated successfully');
      loadHardwareKeys();
    } catch (error) {
      console.error('Error setting primary key:', error);
      toast.error('Failed to set primary key');
    }
  };

  const removeKey = async (keyId: string, credentialId: string) => {
    try {
      // Remove from both tables
      const { error: keyError } = await supabase
        .from('hardware_keys')
        .delete()
        .eq('id', keyId);

      const { error: credError } = await supabase
        .from('webauthn_credentials')
        .delete()
        .eq('credential_id', credentialId);

      if (keyError || credError) {
        throw keyError || credError;
      }

      toast.success('Hardware key removed successfully');
      loadHardwareKeys();
    } catch (error) {
      console.error('Error removing hardware key:', error);
      toast.error('Failed to remove hardware key');
    }
  };

  const testKey = async (credentialId: string) => {
    if (!webAuthnSupported) {
      toast.error('WebAuthn is not supported');
      return;
    }

    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const credentialRequestOptions: CredentialRequestOptions = {
        publicKey: {
          challenge,
          allowCredentials: [{
            id: new TextEncoder().encode(credentialId),
            type: 'public-key',
            transports: ['usb', 'nfc', 'ble'] as AuthenticatorTransport[]
          }],
          timeout: 30000,
          userVerification: 'discouraged'
        }
      };

      const credential = await navigator.credentials.get(credentialRequestOptions);
      
      if (credential) {
        // Update last_used timestamp
        await supabase
          .from('hardware_keys')
          .update({ last_used: new Date().toISOString() })
          .eq('credential_id', credentialId);

        toast.success('Hardware key test successful');
        loadHardwareKeys();
      }
    } catch (error: any) {
      console.error('Hardware key test failed:', error);
      
      if (error.name === 'NotAllowedError') {
        toast.error('Authentication was cancelled or timed out');
      } else {
        toast.error('Hardware key test failed');
      }
    }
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
          <Key className="h-6 w-6" />
          Hardware Security Keys
        </h2>
        <p className="text-muted-foreground">
          Manage FIDO2/WebAuthn hardware security keys for enhanced account protection
        </p>
      </div>

      {!webAuthnSupported && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            WebAuthn is not supported in this browser. Hardware security keys will not work.
            Please use a modern browser that supports WebAuthn.
          </AlertDescription>
        </Alert>
      )}

      {/* Add New Key */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Register New Security Key
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="key-name">Key Name</Label>
            <Input
              id="key-name"
              placeholder="e.g., YubiKey 5 NFC, Personal Key"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              disabled={!webAuthnSupported}
            />
          </div>
          
          <Button 
            onClick={registerNewKey}
            disabled={!webAuthnSupported || registering || !newKeyName.trim()}
            className="w-full"
          >
            {registering ? (
              <>
                <Shield className="h-4 w-4 mr-2 animate-pulse" />
                Touch your security key...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Register Security Key
              </>
            )}
          </Button>
          
          <p className="text-xs text-muted-foreground">
            You'll be prompted to touch your security key to complete registration.
          </p>
        </CardContent>
      </Card>

      {/* Registered Keys */}
      <Card>
        <CardHeader>
          <CardTitle>Registered Keys ({hardwareKeys.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {hardwareKeys.length === 0 ? (
            <div className="text-center py-8">
              <Key className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No Security Keys Registered</h3>
              <p className="text-sm text-muted-foreground">
                Add a hardware security key to enhance your account security
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {hardwareKeys.map((key) => (
                <div key={key.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                        <Usb className="h-5 w-5" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold truncate">{key.key_name}</h3>
                          {key.is_primary && (
                            <Badge variant="default" className="text-xs">
                              <Star className="h-3 w-3 mr-1" />
                              Primary
                            </Badge>
                          )}
                          <Badge variant="outline" className="text-xs">
                            {key.key_type.toUpperCase()}
                          </Badge>
                        </div>
                        
                        <div className="text-sm text-muted-foreground space-y-1">
                          <p>
                            Registered: {new Date(key.registered_at).toLocaleDateString()}
                          </p>
                          <p>
                            Last used: {
                              key.last_used 
                                ? new Date(key.last_used).toLocaleDateString()
                                : 'Never'
                            }
                          </p>
                          {key.manufacturer && (
                            <p>Manufacturer: {key.manufacturer}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!key.is_primary && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setPrimaryKey(key.id)}
                          title="Set as primary"
                        >
                          <Star className="h-4 w-4" />
                        </Button>
                      )}
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => testKey(key.credential_id)}
                        title="Test key"
                      >
                        <Shield className="h-4 w-4" />
                      </Button>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm" title="Edit name">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Edit Key Name</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label htmlFor="edit-name">Key Name</Label>
                              <Input
                                id="edit-name"
                                defaultValue={key.key_name}
                                onChange={(e) => setEditingKey({ ...key, key_name: e.target.value })}
                              />
                            </div>
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                onClick={() => setEditingKey(null)}
                              >
                                Cancel
                              </Button>
                              <Button
                                onClick={() => editingKey && updateKeyName(key.id, editingKey.key_name)}
                              >
                                Save
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeKey(key.id, key.credential_id)}
                        title="Remove key"
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security Recommendations */}
      {hardwareKeys.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Security Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3 p-3 border rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium">Keep backup keys</p>
                <p className="text-sm text-muted-foreground">
                  Register multiple security keys to avoid lockout if one is lost
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-3 border rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium">Store keys securely</p>
                <p className="text-sm text-muted-foreground">
                  Keep your security keys in a safe place and avoid exposing them to extreme conditions
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-3 border rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium">Test regularly</p>
                <p className="text-sm text-muted-foreground">
                  Test your security keys periodically to ensure they're working properly
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};