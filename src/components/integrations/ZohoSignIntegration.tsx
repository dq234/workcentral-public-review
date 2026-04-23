import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Signature, Key, Send, Settings, CheckCircle, AlertCircle, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ZohoSignConfig {
  isConnected: boolean;
  authToken: string;
  region: 'com' | 'eu' | 'in' | 'com.au';
  autoSend: boolean;
  defaultExpiryDays: number;
  enableReminders: boolean;
  reminderFrequency: number;
}

const ZohoSignIntegration: React.FC = () => {
  const { toast } = useToast();
  const [config, setConfig] = useState<ZohoSignConfig>({
    isConnected: false,
    authToken: '',
    region: 'com',
    autoSend: false,
    defaultExpiryDays: 30,
    enableReminders: true,
    reminderFrequency: 3
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadConnectionStatus();
  }, []);

  const loadConnectionStatus = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('zohosign-send', {
        method: 'GET'
      });
      if (!error && data) {
        setConfig(prev => ({ ...prev, isConnected: data.connected }));
      }
    } catch (error) {
      console.error('Failed to load ZohoSign status:', error);
    }
  };

  const handleConnect = async () => {
    if (!config.authToken) {
      toast({
        title: "Missing Configuration",
        description: "Please provide your ZohoSign Auth Token",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('zohosign-send', {
        body: {
          action: 'configure',
          config: {
            auth_token: config.authToken,
            region: config.region
          }
        }
      });

      if (error) throw error;

      // Test connection
      const { data: testData, error: testError } = await supabase.functions.invoke('zohosign-send', {
        body: { action: 'test_connection' }
      });

      if (testError) throw testError;

      setConfig(prev => ({ ...prev, isConnected: testData.connected }));
      
      toast({
        title: "Connected to ZohoSign",
        description: testData.message
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: error.message || "Failed to connect to ZohoSign",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = () => {
    setConfig(prev => ({ ...prev, isConnected: false }));
    toast({
      title: "Disconnected",
      description: "ZohoSign integration has been disconnected"
    });
  };

  const handleTestSend = async () => {
    setIsLoading(true);
    try {
      const testPdf = btoa('Test PDF content');
      const { data, error } = await supabase.functions.invoke('zohosign-send', {
        body: {
          action: 'send_document',
          document_name: 'Test Document.pdf',
          document_content: testPdf,
          subject: 'Test Document - Please Sign',
          signers: [{ name: 'Test Signer', email: 'test@example.com' }],
          expiry_days: config.defaultExpiryDays
        }
      });

      if (error) throw error;
      
      toast({
        title: "Test Successful",
        description: `Test document sent via ZohoSign. Request ID: ${data.request_id}`
      });
    } catch (error) {
      toast({
        title: "Test Failed",
        description: error.message || "Failed to send test document",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRegionUrl = (region: string) => {
    switch (region) {
      case 'eu': return 'https://sign.zoho.eu';
      case 'in': return 'https://sign.zoho.in';
      case 'com.au': return 'https://sign.zoho.com.au';
      default: return 'https://sign.zoho.com';
    }
  };

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Signature className="h-5 w-5" />
            Connection Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {config.isConnected ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span>Connected to ZohoSign</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  <span>Not connected</span>
                </>
              )}
            </div>
            <Badge variant={config.isConnected ? "default" : "secondary"}>
              {config.isConnected ? "Active" : "Inactive"}
            </Badge>
          </div>
          
          {config.isConnected && (
            <div className="text-sm text-muted-foreground">
              Region: {config.region} • Endpoint: {getRegionUrl(config.region)}
            </div>
          )}
        </CardContent>
      </Card>

      {/* API Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            API Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="region">Region</Label>
            <Select 
              value={config.region} 
              onValueChange={(value: 'com' | 'eu' | 'in' | 'com.au') => 
                setConfig(prev => ({ ...prev, region: value }))
              }
              disabled={config.isConnected}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="com">Global (.com)</SelectItem>
                <SelectItem value="eu">Europe (.eu)</SelectItem>
                <SelectItem value="in">India (.in)</SelectItem>
                <SelectItem value="com.au">Australia (.com.au)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="authToken">Auth Token</Label>
            <Input
              id="authToken"
              type="password"
              placeholder="Your ZohoSign Auth Token"
              value={config.authToken}
              onChange={(e) => setConfig(prev => ({ ...prev, authToken: e.target.value }))}
              disabled={config.isConnected}
            />
            <p className="text-sm text-muted-foreground mt-1">
              Get your auth token from ZohoSign API settings
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Document Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Document Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Auto Send</Label>
              <p className="text-sm text-muted-foreground">
                Automatically send documents when they're ready for signature
              </p>
            </div>
            <Switch
              checked={config.autoSend}
              onCheckedChange={(checked) => setConfig(prev => ({ ...prev, autoSend: checked }))}
              disabled={!config.isConnected}
            />
          </div>
          
          <div>
            <Label htmlFor="defaultExpiryDays">Default Expiry (Days)</Label>
            <Input
              id="defaultExpiryDays"
              type="number"
              min="1"
              max="365"
              value={config.defaultExpiryDays}
              onChange={(e) => setConfig(prev => ({ ...prev, defaultExpiryDays: parseInt(e.target.value) }))}
              disabled={!config.isConnected}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label>Enable Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Send automatic reminders to signers
              </p>
            </div>
            <Switch
              checked={config.enableReminders}
              onCheckedChange={(checked) => setConfig(prev => ({ ...prev, enableReminders: checked }))}
              disabled={!config.isConnected}
            />
          </div>
          
          <div>
            <Label htmlFor="reminderFrequency">Reminder Frequency (Days)</Label>
            <Input
              id="reminderFrequency"
              type="number"
              min="1"
              max="30"
              value={config.reminderFrequency}
              onChange={(e) => setConfig(prev => ({ ...prev, reminderFrequency: parseInt(e.target.value) }))}
              disabled={!config.isConnected || !config.enableReminders}
            />
          </div>
        </CardContent>
      </Card>

      {/* ZohoSign Features */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            ZohoSign Features
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Digital Signatures</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Legally binding digital signatures with audit trail
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">Legal</Badge>
                <Badge variant="outline">Secure</Badge>
              </div>
            </div>
            
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Multi-party Signing</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Support for multiple signers with custom signing order
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">Multi-user</Badge>
                <Badge variant="outline">Workflow</Badge>
              </div>
            </div>
            
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Templates</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Pre-built document templates for common use cases
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">Templates</Badge>
                <Badge variant="outline">Reusable</Badge>
              </div>
            </div>
            
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Mobile Support</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Sign documents on mobile devices with touch signatures
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">Mobile</Badge>
                <Badge variant="outline">Touch</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        {!config.isConnected ? (
          <Button onClick={handleConnect} disabled={isLoading}>
            {isLoading ? "Connecting..." : "Connect to ZohoSign"}
          </Button>
        ) : (
          <>
            <Button onClick={handleTestSend} disabled={isLoading} variant="outline">
              <Send className="h-4 w-4 mr-2" />
              {isLoading ? "Sending..." : "Send Test Document"}
            </Button>
            <Button onClick={handleDisconnect} variant="destructive">
              Disconnect
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default ZohoSignIntegration;