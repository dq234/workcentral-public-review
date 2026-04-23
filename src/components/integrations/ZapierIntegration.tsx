import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Zap, Link, Send, Webhook, CheckCircle, AlertCircle, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ZapierWebhook {
  id: string;
  name: string;
  url: string;
  event: string;
  description: string;
  isActive: boolean;
  lastTriggered?: string;
}

const ZapierIntegration: React.FC = () => {
  const { toast } = useToast();
  const [webhooks, setWebhooks] = useState<ZapierWebhook[]>([
    {
      id: '1',
      name: 'New Contact Created',
      url: 'https://hooks.zapier.com/hooks/catch/123456/abcdef/',
      event: 'contact.created',
      description: 'Triggered when a new contact is added to the system',
      isActive: true,
      lastTriggered: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      name: 'Document Signed',
      url: 'https://hooks.zapier.com/hooks/catch/789012/ghijkl/',
      event: 'document.signed',
      description: 'Triggered when a document is successfully signed',
      isActive: false
    }
  ]);
  const [newWebhook, setNewWebhook] = useState({
    name: '',
    url: '',
    event: '',
    description: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [testPayload, setTestPayload] = useState('');

  const handleAddWebhook = () => {
    if (!newWebhook.name || !newWebhook.url || !newWebhook.event) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const webhook: ZapierWebhook = {
      id: Date.now().toString(),
      ...newWebhook,
      isActive: true
    };

    setWebhooks(prev => [...prev, webhook]);
    setNewWebhook({ name: '', url: '', event: '', description: '' });
    
    toast({
      title: "Webhook Added",
      description: "Zapier webhook has been added successfully"
    });
  };

  const handleToggleWebhook = (id: string) => {
    setWebhooks(prev => prev.map(webhook => 
      webhook.id === id ? { ...webhook, isActive: !webhook.isActive } : webhook
    ));
  };

  const handleTestWebhook = async (webhook: ZapierWebhook) => {
    setIsLoading(true);
    
    try {
      const payload = testPayload || JSON.stringify({
        event: webhook.event,
        timestamp: new Date().toISOString(),
        data: {
          test: true,
          message: "This is a test trigger from your application"
        }
      });

      const response = await fetch(webhook.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "no-cors",
        body: payload,
      });

      // Update last triggered time
      setWebhooks(prev => prev.map(w => 
        w.id === webhook.id ? { ...w, lastTriggered: new Date().toISOString() } : w
      ));

      toast({
        title: "Webhook Triggered",
        description: "Test webhook sent successfully. Check your Zap history to confirm.",
      });
    } catch (error) {
      toast({
        title: "Webhook Failed",
        description: "Failed to trigger webhook. Please check the URL and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteWebhook = (id: string) => {
    setWebhooks(prev => prev.filter(webhook => webhook.id !== id));
    toast({
      title: "Webhook Removed",
      description: "Zapier webhook has been removed"
    });
  };

  const availableEvents = [
    'contact.created',
    'contact.updated',
    'document.signed',
    'document.created',
    'task.completed',
    'booking.confirmed',
    'payment.received',
    'user.registered'
  ];

  return (
    <div className="space-y-6">
      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Zapier Integration Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Connect your application with 5,000+ apps using Zapier webhooks. 
              Create automated workflows that trigger when events happen in your system.
            </p>
            
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{webhooks.length}</div>
                <div className="text-sm text-muted-foreground">Total Webhooks</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {webhooks.filter(w => w.isActive).length}
                </div>
                <div className="text-sm text-muted-foreground">Active Webhooks</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {webhooks.filter(w => w.lastTriggered).length}
                </div>
                <div className="text-sm text-muted-foreground">Recently Triggered</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add New Webhook */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add New Webhook
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="webhookName">Webhook Name</Label>
              <Input
                id="webhookName"
                placeholder="e.g., New Contact Notification"
                value={newWebhook.name}
                onChange={(e) => setNewWebhook(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            
            <div>
              <Label htmlFor="webhookEvent">Event</Label>
              <Input
                id="webhookEvent"
                placeholder="e.g., contact.created"
                value={newWebhook.event}
                onChange={(e) => setNewWebhook(prev => ({ ...prev, event: e.target.value }))}
                list="events"
              />
              <datalist id="events">
                {availableEvents.map(event => (
                  <option key={event} value={event} />
                ))}
              </datalist>
            </div>
          </div>
          
          <div>
            <Label htmlFor="webhookUrl">Zapier Webhook URL</Label>
            <Input
              id="webhookUrl"
              placeholder="https://hooks.zapier.com/hooks/catch/..."
              value={newWebhook.url}
              onChange={(e) => setNewWebhook(prev => ({ ...prev, url: e.target.value }))}
            />
          </div>
          
          <div>
            <Label htmlFor="webhookDescription">Description (Optional)</Label>
            <Textarea
              id="webhookDescription"
              placeholder="Describe what this webhook does..."
              value={newWebhook.description}
              onChange={(e) => setNewWebhook(prev => ({ ...prev, description: e.target.value }))}
              rows={2}
            />
          </div>
          
          <Button onClick={handleAddWebhook}>
            <Plus className="h-4 w-4 mr-2" />
            Add Webhook
          </Button>
        </CardContent>
      </Card>

      {/* Existing Webhooks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Webhook className="h-5 w-5" />
            Configured Webhooks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {webhooks.map((webhook) => (
              <div key={webhook.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {webhook.isActive ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-gray-500" />
                    )}
                    <div>
                      <h4 className="font-medium">{webhook.name}</h4>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Badge variant="outline">{webhook.event}</Badge>
                        <Badge variant={webhook.isActive ? "default" : "secondary"}>
                          {webhook.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleTestWebhook(webhook)}
                      disabled={isLoading || !webhook.isActive}
                    >
                      <Send className="h-3 w-3 mr-1" />
                      Test
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleWebhook(webhook.id)}
                    >
                      {webhook.isActive ? "Disable" : "Enable"}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteWebhook(webhook.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
                
                <div className="text-sm text-muted-foreground">
                  {webhook.description}
                </div>
                
                <div className="text-xs text-muted-foreground break-all">
                  <Link className="h-3 w-3 inline mr-1" />
                  {webhook.url}
                </div>
                
                {webhook.lastTriggered && (
                  <div className="text-xs text-muted-foreground">
                    Last triggered: {new Date(webhook.lastTriggered).toLocaleString()}
                  </div>
                )}
              </div>
            ))}
            
            {webhooks.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No webhooks configured yet. Add your first webhook above.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Test Payload */}
      <Card>
        <CardHeader>
          <CardTitle>Test Payload (Optional)</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label htmlFor="testPayload">Custom Test Payload</Label>
            <Textarea
              id="testPayload"
              placeholder="Leave empty to use default test payload, or enter custom JSON..."
              value={testPayload}
              onChange={(e) => setTestPayload(e.target.value)}
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* Setup Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Setup Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-2">How to get your Zapier Webhook URL:</h4>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>Go to Zapier and create a new Zap</li>
                <li>Choose "Webhooks by Zapier" as your trigger app</li>
                <li>Select "Catch Hook" as the trigger event</li>
                <li>Copy the webhook URL provided by Zapier</li>
                <li>Paste the URL in the webhook configuration above</li>
                <li>Test the webhook to ensure it's working</li>
              </ol>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ZapierIntegration;
