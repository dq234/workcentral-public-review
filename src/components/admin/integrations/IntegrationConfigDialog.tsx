
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from 'sonner';

interface IntegrationConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  integration: {
    id: string;
    name: string;
    description: string;
  } | null;
  onSave: (config: any) => void;
}

const IntegrationConfigDialog: React.FC<IntegrationConfigDialogProps> = ({
  open,
  onOpenChange,
  integration,
  onSave
}) => {
  const [config, setConfig] = useState({
    apiKey: '',
    endpoint: '',
    webhookUrl: '',
    syncInterval: '60',
    settings: '{}'
  });

  const handleSave = () => {
    if (!integration) return;

    try {
      const parsedSettings = JSON.parse(config.settings);
      onSave({
        integrationId: integration.id,
        ...config,
        settings: parsedSettings
      });
      toast.success(`${integration.name} configuration saved`);
      onOpenChange(false);
    } catch (error) {
      toast.error('Invalid JSON in settings field');
    }
  };

  if (!integration) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Configure {integration.name}</DialogTitle>
          <DialogDescription>
            Set up the integration parameters and authentication details.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="apiKey">API Key</Label>
            <Input
              id="apiKey"
              type="password"
              value={config.apiKey}
              onChange={(e) => setConfig(prev => ({ ...prev, apiKey: e.target.value }))}
              placeholder="Enter API key"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="endpoint">Endpoint URL</Label>
            <Input
              id="endpoint"
              value={config.endpoint}
              onChange={(e) => setConfig(prev => ({ ...prev, endpoint: e.target.value }))}
              placeholder="https://api.example.com"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="webhookUrl">Webhook URL</Label>
            <Input
              id="webhookUrl"
              value={config.webhookUrl}
              onChange={(e) => setConfig(prev => ({ ...prev, webhookUrl: e.target.value }))}
              placeholder="https://your-app.com/webhook"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="syncInterval">Sync Interval (minutes)</Label>
            <Select value={config.syncInterval} onValueChange={(value) => setConfig(prev => ({ ...prev, syncInterval: value }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 minutes</SelectItem>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="240">4 hours</SelectItem>
                <SelectItem value="1440">24 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="settings">Advanced Settings (JSON)</Label>
            <Textarea
              id="settings"
              value={config.settings}
              onChange={(e) => setConfig(prev => ({ ...prev, settings: e.target.value }))}
              placeholder='{"timeout": 30, "retries": 3}'
              rows={3}
            />
          </div>
        </div>
        
        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Configuration
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default IntegrationConfigDialog;
