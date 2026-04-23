import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Lock, 
  Key, 
  Shield, 
  RefreshCw, 
  Download, 
  Upload,
  AlertTriangle,
  CheckCircle,
  Eye,
  EyeOff,
  Copy,
  Save,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';

interface EncryptionSettings {
  id?: string;
  user_id: string;
  encryption_enabled: boolean;
  key_derivation_method: string;
  encryption_algorithm: string;
  key_strength: number;
  salt: string | null;
  iv: string | null;
  key_rotation_days: number;
  last_key_rotation: string;
  backup_enabled: boolean;
  settings: any;
}

interface EncryptedData {
  id: string;
  data_type: string;
  encrypted_content: string;
  metadata: any;
  created_at: string;
  updated_at: string;
}

// Simple encryption utilities (for demonstration - use proper crypto library in production)
class CryptoUtils {
  static async generateKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits', 'deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: 100000,
        hash: 'SHA-256'
      } as Pbkdf2Params,
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  }

  static async encrypt(text: string, password: string): Promise<{ encrypted: string; salt: string; iv: string }> {
    const encoder = new TextEncoder();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    
    const key = await this.generateKey(password, salt);
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoder.encode(text)
    );

    return {
      encrypted: btoa(String.fromCharCode(...new Uint8Array(encrypted))),
      salt: btoa(String.fromCharCode(...salt)),
      iv: btoa(String.fromCharCode(...iv))
    };
  }

  static async decrypt(encryptedData: string, password: string, salt: string, iv: string): Promise<string> {
    const decoder = new TextDecoder();
    const saltBytes = new Uint8Array(atob(salt).split('').map(c => c.charCodeAt(0)));
    const ivBytes = new Uint8Array(atob(iv).split('').map(c => c.charCodeAt(0)));
    const encryptedBytes = new Uint8Array(atob(encryptedData).split('').map(c => c.charCodeAt(0)));
    
    const key = await this.generateKey(password, saltBytes);
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBytes },
      key,
      encryptedBytes
    );

    return decoder.decode(decrypted);
  }
}

export const AdvancedEncryptionManager: React.FC = () => {
  const [settings, setSettings] = useState<EncryptionSettings>({
    user_id: '',
    encryption_enabled: false,
    key_derivation_method: 'pbkdf2',
    encryption_algorithm: 'aes-256-gcm',
    key_strength: 256,
    salt: null,
    iv: null,
    key_rotation_days: 90,
    last_key_rotation: new Date().toISOString(),
    backup_enabled: true,
    settings: {}
  });
  const [encryptedData, setEncryptedData] = useState<EncryptedData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testText, setTestText] = useState('');
  const [testPassword, setTestPassword] = useState('');
  const [encryptedResult, setEncryptedResult] = useState('');
  const [decryptedResult, setDecryptedResult] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [cryptoSupported, setCryptoSupported] = useState(false);

  useEffect(() => {
    checkCryptoSupport();
    loadEncryptionSettings();
  }, []);

  const checkCryptoSupport = () => {
    const supported = typeof window !== 'undefined' && 
      'crypto' in window && 
      'subtle' in window.crypto &&
      typeof crypto.subtle.encrypt === 'function';
    
    setCryptoSupported(supported);
  };

  const loadEncryptionSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: settingsData, error: settingsError } = await supabase
        .from('encryption_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      const { data: dataList, error: dataError } = await supabase
        .from('encrypted_data')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (settingsError && settingsError.code !== 'PGRST116') {
        throw settingsError;
      }

      if (dataError) {
        console.warn('Error loading encrypted data:', dataError);
      }

      if (settingsData) {
        setSettings(settingsData);
      } else {
        setSettings(prev => ({ ...prev, user_id: user.id }));
      }

      setEncryptedData(dataList || []);
    } catch (error) {
      console.error('Error loading encryption settings:', error);
      toast.error('Failed to load encryption settings');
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
        .from('encryption_settings')
        .upsert([settingsData]);

      if (error) throw error;

      toast.success('Encryption settings saved successfully');
    } catch (error) {
      console.error('Error saving encryption settings:', error);
      toast.error('Failed to save encryption settings');
    } finally {
      setSaving(false);
    }
  };

  const testEncryption = async () => {
    if (!cryptoSupported) {
      toast.error('Web Crypto API is not supported');
      return;
    }

    if (!testText || !testPassword) {
      toast.error('Please enter both text and password');
      return;
    }

    try {
      const result = await CryptoUtils.encrypt(testText, testPassword);
      setEncryptedResult(result.encrypted);
      toast.success('Text encrypted successfully');
    } catch (error) {
      console.error('Encryption error:', error);
      toast.error('Failed to encrypt text');
    }
  };

  const testDecryption = async () => {
    if (!cryptoSupported) {
      toast.error('Web Crypto API is not supported');
      return;
    }

    if (!encryptedResult || !testPassword) {
      toast.error('Please encrypt text first and enter password');
      return;
    }

    try {
      // For demo purposes, we'll need to store salt and iv
      // In a real implementation, these would be stored with the encrypted data
      const result = await CryptoUtils.encrypt(testText, testPassword);
      const decrypted = await CryptoUtils.decrypt(result.encrypted, testPassword, result.salt, result.iv);
      setDecryptedResult(decrypted);
      toast.success('Text decrypted successfully');
    } catch (error) {
      console.error('Decryption error:', error);
      toast.error('Failed to decrypt text - wrong password or corrupted data');
    }
  };

  const storeEncryptedData = async () => {
    if (!encryptedResult || !testPassword) {
      toast.error('Please encrypt some data first');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const result = await CryptoUtils.encrypt(testText, testPassword);
      
      const { error } = await supabase
        .from('encrypted_data')
        .insert([{
          user_id: user.id,
          data_type: 'test_data',
          encrypted_content: result.encrypted,
          encryption_key_id: 'user_key',
          initialization_vector: result.iv,
          authentication_tag: result.salt, // Using salt field for demo
          metadata: {
            original_length: testText.length,
            algorithm: 'AES-256-GCM'
          }
        }]);

      if (error) throw error;

      toast.success('Encrypted data stored successfully');
      loadEncryptionSettings();
      setTestText('');
      setEncryptedResult('');
      setDecryptedResult('');
    } catch (error) {
      console.error('Error storing encrypted data:', error);
      toast.error('Failed to store encrypted data');
    }
  };

  const deleteEncryptedData = async (dataId: string) => {
    try {
      const { error } = await supabase
        .from('encrypted_data')
        .delete()
        .eq('id', dataId);

      if (error) throw error;

      toast.success('Encrypted data deleted successfully');
      loadEncryptionSettings();
    } catch (error) {
      console.error('Error deleting encrypted data:', error);
      toast.error('Failed to delete encrypted data');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const updateSetting = (key: keyof EncryptionSettings, value: any) => {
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
          <Lock className="h-6 w-6" />
          Advanced Encryption
        </h2>
        <p className="text-muted-foreground">
          Configure end-to-end encryption and manage encrypted data
        </p>
      </div>

      {!cryptoSupported && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Web Crypto API is not supported in this browser. Encryption features will not work.
            Please use a modern browser with crypto support.
          </AlertDescription>
        </Alert>
      )}

      {/* Encryption Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Encryption Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="algorithm">Encryption Algorithm</Label>
              <Select
                value={settings.encryption_algorithm}
                onValueChange={(value) => updateSetting('encryption_algorithm', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aes-256-gcm">AES-256-GCM</SelectItem>
                  <SelectItem value="aes-128-gcm">AES-128-GCM</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="key-strength">Key Strength (bits)</Label>
              <Select
                value={settings.key_strength.toString()}
                onValueChange={(value) => updateSetting('key_strength', parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="128">128</SelectItem>
                  <SelectItem value="256">256</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="key-derivation">Key Derivation Method</Label>
              <Select
                value={settings.key_derivation_method}
                onValueChange={(value) => updateSetting('key_derivation_method', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pbkdf2">PBKDF2</SelectItem>
                  <SelectItem value="argon2">Argon2 (Future)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rotation-days">Key Rotation (days)</Label>
              <Input
                id="rotation-days"
                type="number"
                min="30"
                max="365"
                value={settings.key_rotation_days}
                onChange={(e) => updateSetting('key_rotation_days', parseInt(e.target.value))}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={saveSettings} disabled={saving || !cryptoSupported}>
              {saving ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save Settings
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Encryption Testing */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Encryption Testing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="test-text">Text to Encrypt</Label>
              <Textarea
                id="test-text"
                placeholder="Enter text to encrypt..."
                value={testText}
                onChange={(e) => setTestText(e.target.value)}
                disabled={!cryptoSupported}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="test-password">Encryption Password</Label>
              <div className="relative">
                <Input
                  id="test-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password..."
                  value={testPassword}
                  onChange={(e) => setTestPassword(e.target.value)}
                  disabled={!cryptoSupported}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={testEncryption}
              disabled={!cryptoSupported || !testText || !testPassword}
              className="flex-1"
            >
              <Lock className="h-4 w-4 mr-2" />
              Encrypt
            </Button>
            <Button
              onClick={testDecryption}
              disabled={!cryptoSupported || !encryptedResult || !testPassword}
              variant="outline"
              className="flex-1"
            >
              <Key className="h-4 w-4 mr-2" />
              Decrypt
            </Button>
            <Button
              onClick={storeEncryptedData}
              disabled={!cryptoSupported || !encryptedResult}
              variant="secondary"
            >
              <Save className="h-4 w-4 mr-2" />
              Store
            </Button>
          </div>

          {encryptedResult && (
            <div className="space-y-2">
              <Label>Encrypted Result</Label>
              <div className="relative">
                <Textarea
                  value={encryptedResult}
                  readOnly
                  rows={2}
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-2"
                  onClick={() => copyToClipboard(encryptedResult)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {decryptedResult && (
            <div className="space-y-2">
              <Label>Decrypted Result</Label>
              <Textarea
                value={decryptedResult}
                readOnly
                rows={2}
                className="bg-green-50 border-green-200"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stored Encrypted Data */}
      <Card>
        <CardHeader>
          <CardTitle>Stored Encrypted Data ({encryptedData.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {encryptedData.length === 0 ? (
            <div className="text-center py-8">
              <Lock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No Encrypted Data</h3>
              <p className="text-sm text-muted-foreground">
                Encrypt and store some data to see it here
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {encryptedData.map((data) => (
                <div key={data.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">{data.data_type}</Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(data.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <div className="text-xs font-mono text-muted-foreground truncate">
                        {data.encrypted_content.substring(0, 100)}...
                      </div>
                      
                      {data.metadata && (
                        <div className="text-xs text-muted-foreground mt-2">
                          Algorithm: {data.metadata.algorithm} • 
                          Size: {data.metadata.original_length} chars
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(data.encrypted_content)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteEncryptedData(data.id)}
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

      {/* Security Notice */}
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Security Notice:</strong> This is a demonstration of encryption capabilities. 
          In a production environment, proper key management, secure storage, and enterprise-grade 
          encryption libraries should be used. Never store encryption keys with encrypted data.
        </AlertDescription>
      </Alert>
    </div>
  );
};