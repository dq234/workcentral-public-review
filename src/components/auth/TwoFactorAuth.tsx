
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Shield, Smartphone, Key, AlertTriangle, CheckCircle } from 'lucide-react';

interface TwoFactorAuthProps {
  userId: string;
  onSetupComplete?: () => void;
}

export const TwoFactorAuth: React.FC<TwoFactorAuthProps> = ({
  userId,
  onSetupComplete
}) => {
  const [isEnabled, setIsEnabled] = useState(false);
  const [qrCode, setQrCode] = useState<string>('');
  const [verificationCode, setVerificationCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [isSetupMode, setIsSetupMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleEnable2FA = async () => {
    setIsLoading(true);
    try {
      // Generate QR code and setup secret
      const response = await fetch('/api/auth/2fa/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      
      const data = await response.json();
      setQrCode(data.qrCode);
      setIsSetupMode(true);
      toast.success('Scan the QR code with your authenticator app');
    } catch (error) {
      toast.error('Failed to setup 2FA');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySetup = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/2fa/verify-setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, code: verificationCode })
      });
      
      const data = await response.json();
      if (data.success) {
        setIsEnabled(true);
        setBackupCodes(data.backupCodes);
        setIsSetupMode(false);
        toast.success('2FA enabled successfully!');
        onSetupComplete?.();
      } else {
        toast.error('Invalid verification code');
      }
    } catch (error) {
      toast.error('Failed to verify 2FA setup');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisable2FA = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      
      if (response.ok) {
        setIsEnabled(false);
        setQrCode('');
        setBackupCodes([]);
        toast.success('2FA disabled');
      }
    } catch (error) {
      toast.error('Failed to disable 2FA');
    } finally {
      setIsLoading(false);
    }
  };

  const generateNewBackupCodes = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/2fa/backup-codes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      
      const data = await response.json();
      setBackupCodes(data.backupCodes);
      toast.success('New backup codes generated');
    } catch (error) {
      toast.error('Failed to generate backup codes');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Two-Factor Authentication
          </CardTitle>
          <CardDescription>
            Add an extra layer of security to your account with 2FA
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span>Enable 2FA</span>
              <Badge variant={isEnabled ? 'default' : 'secondary'}>
                {isEnabled ? 'Enabled' : 'Disabled'}
              </Badge>
            </div>
            <Switch
              checked={isEnabled}
              onCheckedChange={isEnabled ? handleDisable2FA : handleEnable2FA}
              disabled={isLoading}
            />
          </div>

          {isSetupMode && qrCode && (
            <div className="space-y-4 p-4 border rounded-lg">
              <div className="text-center">
                <h3 className="font-medium mb-2">Setup Your Authenticator</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Scan this QR code with your authenticator app
                </p>
                <div className="flex justify-center mb-4">
                  <img src={qrCode} alt="2FA QR Code" className="border rounded" />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="verification-code">Enter verification code</Label>
                <Input
                  id="verification-code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder="6-digit code"
                  maxLength={6}
                />
              </div>
              
              <Button 
                onClick={handleVerifySetup} 
                disabled={isLoading || verificationCode.length !== 6}
                className="w-full"
              >
                {isLoading ? 'Verifying...' : 'Verify & Enable'}
              </Button>
            </div>
          )}

          {isEnabled && backupCodes.length > 0 && (
            <div className="space-y-4 p-4 border rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
              <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
                <AlertTriangle className="h-4 w-4" />
                <span className="font-medium">Backup Codes</span>
              </div>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                Save these backup codes in a safe place. You can use them to access your account if you lose your authenticator device.
              </p>
              
              <div className="grid grid-cols-2 gap-2">
                {backupCodes.map((code, index) => (
                  <code key={index} className="block p-2 bg-white dark:bg-gray-800 rounded border text-center font-mono text-sm">
                    {code}
                  </code>
                ))}
              </div>
              
              <Button variant="outline" size="sm" onClick={generateNewBackupCodes}>
                Generate New Codes
              </Button>
            </div>
          )}

          {isEnabled && (
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">Your account is protected with 2FA</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
