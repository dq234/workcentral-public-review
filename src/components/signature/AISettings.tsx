import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Brain } from 'lucide-react';
import { toast } from 'sonner';

const AISettings: React.FC = () => {
  const [settings, setSettings] = useState({
    autoProcess: true,
    confidenceThreshold: 85,
    enableSecurityScan: true,
    aiModel: 'gpt-4o-mini'
  });

  const saveSettings = () => {
    toast.success('AI settings saved successfully');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Auto-process documents</p>
              <p className="text-sm text-muted-foreground">Automatically start AI analysis when documents are uploaded</p>
            </div>
            <Switch checked={settings.autoProcess} onCheckedChange={(checked) => setSettings(prev => ({...prev, autoProcess: checked}))} />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Enable security scanning</p>
              <p className="text-sm text-muted-foreground">Scan documents for potential security threats</p>
            </div>
            <Switch checked={settings.enableSecurityScan} onCheckedChange={(checked) => setSettings(prev => ({...prev, enableSecurityScan: checked}))} />
          </div>

          <div>
            <p className="font-medium mb-2">AI Model</p>
            <Badge className="bg-blue-100 text-blue-800">{settings.aiModel}</Badge>
          </div>

          <Button onClick={saveSettings} className="w-full">
            Save Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AISettings;