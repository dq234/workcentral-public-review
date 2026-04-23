import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Building, Key, Users, Database, RefreshCw, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SalesforceConfig {
  isConnected: boolean;
  instanceUrl: string;
  clientId: string;
  clientSecret: string;
  autoSync: boolean;
  syncInterval: number;
  lastSync?: string;
}

const SalesforceIntegration: React.FC = () => {
  const { toast } = useToast();
  const [config, setConfig] = useState<SalesforceConfig>({
    isConnected: false,
    instanceUrl: '',
    clientId: '',
    clientSecret: '',
    autoSync: false,
    syncInterval: 60
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleConnect = async () => {
    if (!config.instanceUrl || !config.clientId || !config.clientSecret) {
      toast({
        title: "Missing Configuration",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      // Simulate connection process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setConfig(prev => ({ 
        ...prev, 
        isConnected: true,
        lastSync: new Date().toISOString()
      }));
      
      toast({
        title: "Connected to Salesforce",
        description: "Successfully connected to your Salesforce instance"
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Failed to connect to Salesforce",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = () => {
    setConfig(prev => ({ 
      ...prev, 
      isConnected: false,
      lastSync: undefined
    }));
    
    toast({
      title: "Disconnected",
      description: "Salesforce integration has been disconnected"
    });
  };

  const handleSync = async () => {
    setIsLoading(true);
    try {
      // Simulate sync process
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      setConfig(prev => ({ 
        ...prev, 
        lastSync: new Date().toISOString()
      }));
      
      toast({
        title: "Sync Complete",
        description: "Data synchronization completed successfully"
      });
    } catch (error) {
      toast({
        title: "Sync Failed",
        description: "Failed to synchronize data",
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
            <Building className="h-5 w-5" />
            Connection Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {config.isConnected ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span>Connected to Salesforce</span>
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
          
          {config.lastSync && (
            <div className="text-sm text-muted-foreground">
              Last sync: {new Date(config.lastSync).toLocaleString()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Salesforce Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="instanceUrl">Instance URL</Label>
              <Input
                id="instanceUrl"
                placeholder="https://your-instance.salesforce.com"
                value={config.instanceUrl}
                onChange={(e) => setConfig(prev => ({ ...prev, instanceUrl: e.target.value }))}
                disabled={config.isConnected}
              />
            </div>
            
            <div>
              <Label htmlFor="clientId">Client ID</Label>
              <Input
                id="clientId"
                placeholder="Your Salesforce Client ID"
                value={config.clientId}
                onChange={(e) => setConfig(prev => ({ ...prev, clientId: e.target.value }))}
                disabled={config.isConnected}
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="clientSecret">Client Secret</Label>
            <Input
              id="clientSecret"
              type="password"
              placeholder="Your Salesforce Client Secret"
              value={config.clientSecret}
              onChange={(e) => setConfig(prev => ({ ...prev, clientSecret: e.target.value }))}
              disabled={config.isConnected}
            />
          </div>
        </CardContent>
      </Card>

      {/* Sync Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Synchronization Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Auto Sync</Label>
              <p className="text-sm text-muted-foreground">
                Automatically synchronize data at regular intervals
              </p>
            </div>
            <Switch
              checked={config.autoSync}
              onCheckedChange={(checked) => setConfig(prev => ({ ...prev, autoSync: checked }))}
              disabled={!config.isConnected}
            />
          </div>
          
          <Separator />
          
          <div>
            <Label htmlFor="syncInterval">Sync Interval (minutes)</Label>
            <Input
              id="syncInterval"
              type="number"
              min="15"
              max="1440"
              value={config.syncInterval}
              onChange={(e) => setConfig(prev => ({ ...prev, syncInterval: parseInt(e.target.value) }))}
              disabled={!config.isConnected || !config.autoSync}
            />
          </div>
        </CardContent>
      </Card>

      {/* Data Mappings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Data Mappings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Contacts</h4>
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>• Name → Full Name</div>
                  <div>• Email → Email Address</div>
                  <div>• Phone → Phone Number</div>
                  <div>• Company → Account Name</div>
                </div>
              </div>
              
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Opportunities</h4>
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>• Deal Name → Opportunity Name</div>
                  <div>• Amount → Amount</div>
                  <div>• Stage → Stage</div>
                  <div>• Close Date → Close Date</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        {!config.isConnected ? (
          <Button onClick={handleConnect} disabled={isLoading}>
            {isLoading ? "Connecting..." : "Connect to Salesforce"}
          </Button>
        ) : (
          <>
            <Button onClick={handleSync} disabled={isLoading} variant="outline">
              {isLoading ? "Syncing..." : "Sync Now"}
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

export default SalesforceIntegration;