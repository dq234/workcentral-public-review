import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, MessageSquare, Clock, Zap, Settings, Play, Pause, TrendingUp } from "lucide-react";
import { toast } from 'sonner';

const WhatsAppAutomation: React.FC = () => {
  const [automationSettings, setAutomationSettings] = useState({
    welcomeMessage: "Hi! 👋 Welcome to our WhatsApp sales assistant. How can I help you today?",
    autoResponse: true,
    leadScoringEnabled: true,
    escalationThreshold: 3,
    followUpEnabled: true,
    followUpDelay: 24, // hours
    businessHours: {
      enabled: true,
      start: "09:00",
      end: "18:00"
    }
  });

  const [workflows, setWorkflows] = useState([
    {
      id: 1,
      name: "Lead Qualification",
      trigger: "New conversation",
      status: "active",
      steps: 5,
      description: "Automatically qualify incoming leads and score them"
    },
    {
      id: 2,
      name: "Product Recommendation",
      trigger: "Budget confirmed",
      status: "active",
      steps: 3,
      description: "Suggest relevant products based on lead profile"
    },
    {
      id: 3,
      name: "Follow-up Sequence",
      trigger: "No response 24h",
      status: "paused",
      steps: 4,
      description: "Automated follow-up for dormant conversations"
    }
  ]);

  const handleSaveSettings = () => {
    toast.success('Automation settings saved successfully');
    console.log('Saving automation settings:', automationSettings);
  };

  const toggleWorkflow = (workflowId: number) => {
    setWorkflows(prev => 
      prev.map(workflow => 
        workflow.id === workflowId 
          ? { ...workflow, status: workflow.status === 'active' ? 'paused' : 'active' }
          : workflow
      )
    );
    toast.success('Workflow status updated');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Bot className="h-6 w-6" />
          WhatsApp Sales Automation
        </h2>
        <p className="text-muted-foreground">
          Configure AI-powered sales automation and workflows
        </p>
      </div>

      <Tabs defaultValue="settings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="settings">AI Settings</TabsTrigger>
          <TabsTrigger value="workflows">Workflows</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Basic Configuration
                </CardTitle>
                <CardDescription>
                  Core AI assistant settings for WhatsApp
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="welcome">Welcome Message</Label>
                  <Textarea
                    id="welcome"
                    value={automationSettings.welcomeMessage}
                    onChange={(e) => setAutomationSettings({
                      ...automationSettings,
                      welcomeMessage: e.target.value
                    })}
                    placeholder="Enter welcome message..."
                    rows={3}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Auto Response</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically respond to incoming messages
                    </p>
                  </div>
                  <Switch
                    checked={automationSettings.autoResponse}
                    onCheckedChange={(checked) => setAutomationSettings({
                      ...automationSettings,
                      autoResponse: checked
                    })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Lead Scoring</Label>
                    <p className="text-sm text-muted-foreground">
                      Enable AI-powered lead scoring
                    </p>
                  </div>
                  <Switch
                    checked={automationSettings.leadScoringEnabled}
                    onCheckedChange={(checked) => setAutomationSettings({
                      ...automationSettings,
                      leadScoringEnabled: checked
                    })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="escalation">Escalation Threshold</Label>
                  <Select 
                    value={automationSettings.escalationThreshold.toString()}
                    onValueChange={(value) => setAutomationSettings({
                      ...automationSettings,
                      escalationThreshold: parseInt(value)
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">After 1 failed attempt</SelectItem>
                      <SelectItem value="2">After 2 failed attempts</SelectItem>
                      <SelectItem value="3">After 3 failed attempts</SelectItem>
                      <SelectItem value="5">After 5 failed attempts</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Business Hours & Follow-up */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Schedule & Follow-up
                </CardTitle>
                <CardDescription>
                  Configure business hours and automated follow-ups
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Business Hours</Label>
                    <p className="text-sm text-muted-foreground">
                      Only respond during business hours
                    </p>
                  </div>
                  <Switch
                    checked={automationSettings.businessHours.enabled}
                    onCheckedChange={(checked) => setAutomationSettings({
                      ...automationSettings,
                      businessHours: {
                        ...automationSettings.businessHours,
                        enabled: checked
                      }
                    })}
                  />
                </div>

                {automationSettings.businessHours.enabled && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="start">Start Time</Label>
                      <Input
                        id="start"
                        type="time"
                        value={automationSettings.businessHours.start}
                        onChange={(e) => setAutomationSettings({
                          ...automationSettings,
                          businessHours: {
                            ...automationSettings.businessHours,
                            start: e.target.value
                          }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="end">End Time</Label>
                      <Input
                        id="end"
                        type="time"
                        value={automationSettings.businessHours.end}
                        onChange={(e) => setAutomationSettings({
                          ...automationSettings,
                          businessHours: {
                            ...automationSettings.businessHours,
                            end: e.target.value
                          }
                        })}
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Auto Follow-up</Label>
                    <p className="text-sm text-muted-foreground">
                      Send follow-up messages to inactive leads
                    </p>
                  </div>
                  <Switch
                    checked={automationSettings.followUpEnabled}
                    onCheckedChange={(checked) => setAutomationSettings({
                      ...automationSettings,
                      followUpEnabled: checked
                    })}
                  />
                </div>

                {automationSettings.followUpEnabled && (
                  <div className="space-y-2">
                    <Label htmlFor="delay">Follow-up Delay (hours)</Label>
                    <Input
                      id="delay"
                      type="number"
                      value={automationSettings.followUpDelay}
                      onChange={(e) => setAutomationSettings({
                        ...automationSettings,
                        followUpDelay: parseInt(e.target.value)
                      })}
                      min="1"
                      max="168"
                    />
                  </div>
                )}

                <Button onClick={handleSaveSettings} className="w-full">
                  Save Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="workflows" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Sales Workflows
              </CardTitle>
              <CardDescription>
                Automated workflows for different sales scenarios
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {workflows.map((workflow) => (
                  <div key={workflow.id} className="flex items-center justify-between p-4 border border-accent/20 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        {workflow.status === 'active' ? (
                          <Play className="h-4 w-4 text-primary" />
                        ) : (
                          <Pause className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-medium">{workflow.name}</h4>
                        <p className="text-sm text-muted-foreground">{workflow.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{workflow.trigger}</Badge>
                          <Badge variant="secondary">{workflow.steps} steps</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={workflow.status === 'active' ? 'default' : 'secondary'}
                      >
                        {workflow.status}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleWorkflow(workflow.id)}
                      >
                        {workflow.status === 'active' ? 'Pause' : 'Activate'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Message Templates
              </CardTitle>
              <CardDescription>
                Pre-configured messages for different sales scenarios
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-accent/20">
                  <CardHeader>
                    <CardTitle className="text-lg">Welcome & Greeting</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      First impression messages for new contacts
                    </p>
                    <Button variant="outline" size="sm">
                      Edit Templates
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-accent/20">
                  <CardHeader>
                    <CardTitle className="text-lg">Product Presentations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Templates for showcasing products and services
                    </p>
                    <Button variant="outline" size="sm">
                      Edit Templates
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-accent/20">
                  <CardHeader>
                    <CardTitle className="text-lg">Objection Handling</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Responses for common sales objections
                    </p>
                    <Button variant="outline" size="sm">
                      Edit Templates
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-accent/20">
                  <CardHeader>
                    <CardTitle className="text-lg">Follow-up Messages</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Automated follow-up sequences
                    </p>
                    <Button variant="outline" size="sm">
                      Edit Templates
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WhatsAppAutomation;