import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Key, Send, Settings, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface DocuSignConfig {
  isConnected: boolean;
  integrationKey: string;
  secretKey: string;
  accountId: string;
  environment: 'sandbox' | 'production';
  autoSend: boolean;
  defaultTemplate: string;
}

const DocuSignIntegration: React.FC = () => {
  const { toast } = useToast();
  const [config, setConfig] = useState<DocuSignConfig>({
    isConnected: false,
    integrationKey: '',
    secretKey: '',
    accountId: '',
    environment: 'sandbox',
    autoSend: false,
    defaultTemplate: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  // Load connection status on component mount
  useEffect(() => {
    loadConnectionStatus();
  }, []);

  const loadConnectionStatus = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('docusign-auth', {
        method: 'GET'
      });

      if (error) throw error;

      setConfig(prev => ({
        ...prev,
        isConnected: data.connected || false
      }));
    } catch (error) {
      console.error('Failed to load DocuSign status:', error);
    }
  };

  const handleConnect = async () => {
    if (!config.integrationKey || !config.secretKey || !config.accountId) {
      toast({
        title: "Missing Configuration",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      // First configure DocuSign
      const { data: configResponse, error: configError } = await supabase.functions.invoke('docusign-auth', {
        body: {
          action: 'configure',
          config: {
            integration_key: config.integrationKey,
            secret_key: config.secretKey,
            account_id: config.accountId,
            base_url: config.environment === 'production' 
              ? 'https://na1.docusign.net/restapi' 
              : 'https://demo.docusign.net/restapi',
            redirect_uri: `${window.location.origin}/app/integrations`
          }
        }
      });

      if (configError) throw configError;

      // Get authorization URL
      const { data: authData, error: authError } = await supabase.functions.invoke('docusign-auth', {
        body: { action: 'get_auth_url' }
      });

      if (authError) throw authError;

      // Redirect to DocuSign for OAuth
      window.location.href = authData.auth_url;
      
    } catch (error) {
      console.error('DocuSign connection error:', error);
      toast({
        title: "Connection Failed",
        description: error.message || "Failed to connect to DocuSign",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      // You would implement a disconnect endpoint here
      setConfig(prev => ({ ...prev, isConnected: false }));
      
      toast({
        title: "Disconnected",
        description: "DocuSign integration has been disconnected"
      });
    } catch (error) {
      toast({
        title: "Disconnect Failed",
        description: "Failed to disconnect from DocuSign",
        variant: "destructive"
      });
    }
  };

  const handleTestSend = async () => {
    setIsLoading(true);
    try {
      // Create a test PDF document (base64 encoded)
      const testDocumentContent = btoa(`%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
>>
endobj

4 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
100 700 Td
(Test Document) Tj
ET
endstream
endobj

xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000205 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
299
%%EOF`);

      const { data, error } = await supabase.functions.invoke('docusign-send', {
        body: {
          document_name: 'Test Document.pdf',
          document_content: testDocumentContent,
          subject: 'Test Document - Please Sign',
          signers: [{
            name: 'Test Signer',
            email: 'test@example.com',
            order: 1
          }]
        }
      });

      if (error) throw error;
      
      toast({
        title: "Test Successful",
        description: `Test document sent successfully via DocuSign. Envelope ID: ${data.envelope_id}`,
      });
    } catch (error) {
      console.error('DocuSign test error:', error);
      toast({
        title: "Test Failed",
        description: error.message || "Failed to send test document",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Connection Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {config.isConnected ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span>Connected to DocuSign</span>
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
              Environment: {config.environment}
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
            <Label htmlFor="environment">Environment</Label>
            <Select 
              value={config.environment} 
              onValueChange={(value: 'sandbox' | 'production') => 
                setConfig(prev => ({ ...prev, environment: value }))
              }
              disabled={config.isConnected}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sandbox">Sandbox</SelectItem>
                <SelectItem value="production">Production</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="integrationKey">Integration Key</Label>
              <Input
                id="integrationKey"
                placeholder="Your DocuSign Integration Key"
                value={config.integrationKey}
                onChange={(e) => setConfig(prev => ({ ...prev, integrationKey: e.target.value }))}
                disabled={config.isConnected}
              />
            </div>
            
            <div>
              <Label htmlFor="accountId">Account ID</Label>
              <Input
                id="accountId"
                placeholder="Your DocuSign Account ID"
                value={config.accountId}
                onChange={(e) => setConfig(prev => ({ ...prev, accountId: e.target.value }))}
                disabled={config.isConnected}
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="secretKey">Secret Key</Label>
            <Input
              id="secretKey"
              type="password"
              placeholder="Your DocuSign Secret Key"
              value={config.secretKey}
              onChange={(e) => setConfig(prev => ({ ...prev, secretKey: e.target.value }))}
              disabled={config.isConnected}
            />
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
            <Label htmlFor="defaultTemplate">Default Template</Label>
            <Select 
              value={config.defaultTemplate} 
              onValueChange={(value) => setConfig(prev => ({ ...prev, defaultTemplate: value }))}
              disabled={!config.isConnected}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a template" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="contract">Standard Contract</SelectItem>
                <SelectItem value="nda">Non-Disclosure Agreement</SelectItem>
                <SelectItem value="proposal">Business Proposal</SelectItem>
                <SelectItem value="invoice">Invoice Template</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Signature Templates */}
      <Card>
        <CardHeader>
          <CardTitle>Available Templates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Business Contract</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Standard business contract with signature fields
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">Contract</Badge>
                <Badge variant="outline">Multi-party</Badge>
              </div>
            </div>
            
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Service Agreement</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Service agreement with terms and conditions
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">Service</Badge>
                <Badge variant="outline">Terms</Badge>
              </div>
            </div>
            
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">NDA Template</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Non-disclosure agreement template
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">Confidential</Badge>
                <Badge variant="outline">Legal</Badge>
              </div>
            </div>
            
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Invoice Form</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Invoice approval and signature form
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="outline">Financial</Badge>
                <Badge variant="outline">Approval</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        {!config.isConnected ? (
          <Button onClick={handleConnect} disabled={isLoading}>
            {isLoading ? "Connecting..." : "Connect to DocuSign"}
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

export default DocuSignIntegration;