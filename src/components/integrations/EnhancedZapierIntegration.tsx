import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Zap, 
  Plus, 
  Play, 
  Settings,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  Copy
} from 'lucide-react';
import { toast } from 'sonner';

interface ZapierConnection {
  id: string;
  name: string;
  webhook_url: string;
  trigger_event: string;
  target_app: string;
  status: 'active' | 'paused' | 'error';
  success_count: number;
  last_triggered?: string;
}

const EnhancedZapierIntegration: React.FC = () => {
  const [connections, setConnections] = useState<ZapierConnection[]>([
    {
      id: '1',
      name: 'New Lead to Slack',
      webhook_url: 'https://hooks.zapier.com/hooks/catch/123456/abcdef/',
      trigger_event: 'lead_created',
      target_app: 'Slack',
      status: 'active',
      success_count: 156,
      last_triggered: '2024-01-15T10:30:00Z'
    }
  ]);
  
  const [newConnection, setNewConnection] = useState({
    name: '',
    webhook_url: '',
    trigger_event: '',
    target_app: ''
  });

  const addConnection = () => {
    if (!newConnection.name || !newConnection.webhook_url) {
      toast.error('Please fill in all required fields');
      return;
    }

    const connection: ZapierConnection = {
      id: Date.now().toString(),
      ...newConnection,
      status: 'active',
      success_count: 0
    };

    setConnections([...connections, connection]);
    setNewConnection({ name: '', webhook_url: '', trigger_event: '', target_app: '' });
    toast.success('Zapier connection added successfully');
  };

  const testConnection = async (connection: ZapierConnection) => {
    try {
      const testData = {
        test: true,
        timestamp: new Date().toISOString(),
        event: connection.trigger_event,
        data: { sample: 'test data' }
      };

      await fetch(connection.webhook_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        mode: 'no-cors',
        body: JSON.stringify(testData)
      });

      toast.success('Test webhook sent to Zapier');
    } catch (error) {
      toast.error('Failed to send test webhook');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          Enhanced Zapier Integration
        </CardTitle>
        <CardDescription>
          Connect with 5000+ apps through Zapier webhooks and automation
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="connections">
          <TabsList>
            <TabsTrigger value="connections">Connections</TabsTrigger>
            <TabsTrigger value="setup">Setup New</TabsTrigger>
            <TabsTrigger value="events">Available Events</TabsTrigger>
          </TabsList>

          <TabsContent value="connections" className="space-y-4">
            {connections.map((connection) => (
              <Card key={connection.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-medium">{connection.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {connection.trigger_event} → {connection.target_app}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={connection.status === 'active' ? 'default' : 'secondary'}>
                        {connection.status}
                      </Badge>
                      <Button variant="outline" size="sm" onClick={() => testConnection(connection)}>
                        <Play className="h-4 w-4 mr-2" />
                        Test
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Success: {connection.success_count}</span>
                    {connection.last_triggered && (
                      <span>Last: {new Date(connection.last_triggered).toLocaleString()}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="setup" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="Connection name"
                value={newConnection.name}
                onChange={(e) => setNewConnection({...newConnection, name: e.target.value})}
              />
              <Select
                value={newConnection.trigger_event}
                onValueChange={(value) => setNewConnection({...newConnection, trigger_event: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Trigger event" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lead_created">New Lead Created</SelectItem>
                  <SelectItem value="visitor_checkin">Visitor Check-in</SelectItem>
                  <SelectItem value="document_signed">Document Signed</SelectItem>
                  <SelectItem value="task_completed">Task Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Input
              placeholder="Zapier webhook URL"
              value={newConnection.webhook_url}
              onChange={(e) => setNewConnection({...newConnection, webhook_url: e.target.value})}
            />
            
            <Button onClick={addConnection} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Zapier Connection
            </Button>
          </TabsContent>

          <TabsContent value="events" className="space-y-4">
            <div className="grid gap-4">
              {[
                { event: 'lead_created', description: 'Triggered when a new lead is created' },
                { event: 'visitor_checkin', description: 'Triggered when visitor checks in' },
                { event: 'document_signed', description: 'Triggered when document is signed' },
                { event: 'task_completed', description: 'Triggered when task is completed' }
              ].map((event) => (
                <Card key={event.event}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{event.event}</h4>
                        <p className="text-sm text-muted-foreground">{event.description}</p>
                      </div>
                      <Button variant="outline" size="sm">
                        <Copy className="h-4 w-4 mr-2" />
                        Copy Event
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default EnhancedZapierIntegration;