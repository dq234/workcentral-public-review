import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';
import { HeadphonesIcon, Ticket, BookOpen, Clock, Zap, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface SupportSettingsProps {
  workspaceId?: string;
}

export const SupportSettings: React.FC<SupportSettingsProps> = ({ workspaceId }) => {
  const { getSetting, updateSetting, isUpdating } = useUnifiedSettings('support', workspaceId);
  const [customPriorities, setCustomPriorities] = useState<string[]>(
    getSetting('ticket_priorities', ['Low', 'Medium', 'High', 'Critical', 'Emergency'])
  );
  const [newPriority, setNewPriority] = useState('');

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: workspaceId ? 'workspace' : 'user' });
  };

  const addCustomPriority = () => {
    if (newPriority.trim() && !customPriorities.includes(newPriority.trim())) {
      const updatedPriorities = [...customPriorities, newPriority.trim()];
      setCustomPriorities(updatedPriorities);
      handleSettingChange('ticket_priorities', updatedPriorities);
      setNewPriority('');
      toast.success('Priority level added');
    }
  };

  const removeCustomPriority = (priorityToRemove: string) => {
    const updatedPriorities = customPriorities.filter(priority => priority !== priorityToRemove);
    setCustomPriorities(updatedPriorities);
    handleSettingChange('ticket_priorities', updatedPriorities);
    toast.success('Priority level removed');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HeadphonesIcon className="h-4 w-4" />
            Support Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="tickets" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="tickets">Ticketing</TabsTrigger>
              <TabsTrigger value="knowledge">Knowledge Base</TabsTrigger>
              <TabsTrigger value="sla">SLA Management</TabsTrigger>
              <TabsTrigger value="automation">Automation</TabsTrigger>
            </TabsList>

            <TabsContent value="tickets" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Ticket className="h-5 w-5" />
                  Ticket Management
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Default Ticket Assignment</Label>
                    <Select
                      value={getSetting('default_ticket_assignment', 'round_robin')}
                      onValueChange={(value) => handleSettingChange('default_ticket_assignment', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned">Unassigned</SelectItem>
                        <SelectItem value="round_robin">Round Robin</SelectItem>
                        <SelectItem value="skill_based">Skill Based</SelectItem>
                        <SelectItem value="workload_based">Workload Based</SelectItem>
                        <SelectItem value="department">Department Based</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Ticket Number Format</Label>
                    <Select
                      value={getSetting('ticket_number_format', 'TICKET-YYYY-NNNN')}
                      onValueChange={(value) => handleSettingChange('ticket_number_format', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="TICKET-YYYY-NNNN">TICKET-2024-0001</SelectItem>
                        <SelectItem value="SUP-YYYYMMDD-NNN">SUP-20241225-001</SelectItem>
                        <SelectItem value="TKT-NNNNNN">TKT-000001</SelectItem>
                        <SelectItem value="YYYYMMDD-NNNN">20241225-0001</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Auto Close Resolved Tickets (Days)</Label>
                    <Input
                      type="number"
                      value={getSetting('auto_close_resolved_days', 7)}
                      onChange={(e) => handleSettingChange('auto_close_resolved_days', parseInt(e.target.value))}
                      min="1"
                      max="30"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Customer Response Timeout (Hours)</Label>
                    <Input
                      type="number"
                      value={getSetting('customer_response_timeout_hours', 72)}
                      onChange={(e) => handleSettingChange('customer_response_timeout_hours', parseInt(e.target.value))}
                      min="1"
                      max="168"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Enable Email Integration</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_email_integration', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_email_integration', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Create tickets from incoming emails
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Allow Customer Portal Access</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_customer_portal', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_customer_portal', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Let customers view and update their tickets
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Priority Levels</Label>
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {customPriorities.map((priority, index) => (
                        <Badge key={index} variant="outline" className="flex items-center gap-1">
                          {priority}
                          <button
                            onClick={() => removeCustomPriority(priority)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add custom priority"
                        value={newPriority}
                        onChange={(e) => setNewPriority(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addCustomPriority()}
                      />
                      <Button onClick={addCustomPriority} size="sm">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="knowledge" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Knowledge Base
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Article Approval Process</Label>
                    <Select
                      value={getSetting('article_approval_process', 'auto_publish')}
                      onValueChange={(value) => handleSettingChange('article_approval_process', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="auto_publish">Auto Publish</SelectItem>
                        <SelectItem value="require_approval">Require Approval</SelectItem>
                        <SelectItem value="peer_review">Peer Review</SelectItem>
                        <SelectItem value="manager_approval">Manager Approval</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Article Revision Tracking</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_article_versioning', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_article_versioning', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Track article revisions and changes
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Public Knowledge Base</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_public_kb', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_public_kb', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Make knowledge base publicly accessible
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Article Feedback</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_article_feedback', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_article_feedback', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Allow users to rate and comment on articles
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Suggested Articles</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_suggested_articles', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_suggested_articles', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Suggest relevant articles for tickets
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Article Analytics</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_article_analytics', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_article_analytics', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Track article views and search terms
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="sla" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  SLA Management
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Critical Priority Response Time (Minutes)</Label>
                    <Input
                      type="number"
                      value={getSetting('critical_response_time_minutes', 15)}
                      onChange={(e) => handleSettingChange('critical_response_time_minutes', parseInt(e.target.value))}
                      min="1"
                      max="480"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>High Priority Response Time (Hours)</Label>
                    <Input
                      type="number"
                      value={getSetting('high_response_time_hours', 2)}
                      onChange={(e) => handleSettingChange('high_response_time_hours', parseInt(e.target.value))}
                      min="1"
                      max="24"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Medium Priority Response Time (Hours)</Label>
                    <Input
                      type="number"
                      value={getSetting('medium_response_time_hours', 8)}
                      onChange={(e) => handleSettingChange('medium_response_time_hours', parseInt(e.target.value))}
                      min="1"
                      max="48"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Low Priority Response Time (Hours)</Label>
                    <Input
                      type="number"
                      value={getSetting('low_response_time_hours', 24)}
                      onChange={(e) => handleSettingChange('low_response_time_hours', parseInt(e.target.value))}
                      min="1"
                      max="168"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Resolution Time Tracking</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_resolution_tracking', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_resolution_tracking', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Track time to resolution for each ticket
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>SLA Breach Notifications</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_sla_notifications', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_sla_notifications', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Send alerts when SLA is at risk of breach
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Escalation Rules</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_escalation_rules', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_escalation_rules', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Automatically escalate tickets based on SLA
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Business Hours Only</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('sla_business_hours_only', true)}
                        onCheckedChange={(checked) => handleSettingChange('sla_business_hours_only', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Calculate SLA only during business hours
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="automation" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Support Automation
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Auto-Reply to New Tickets</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_auto_reply', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_auto_reply', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Send automatic confirmation emails
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Smart Ticket Categorization</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_smart_categorization', false)}
                        onCheckedChange={(checked) => handleSettingChange('enable_smart_categorization', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Use AI to categorize tickets automatically
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Satisfaction Surveys</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_satisfaction_surveys', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_satisfaction_surveys', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Send surveys after ticket resolution
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Macro Responses</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_macro_responses', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_macro_responses', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Enable quick response templates
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Time Tracking</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_time_tracking', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_time_tracking', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Track agent time spent on tickets
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Follow-up Reminders</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_followup_reminders', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_followup_reminders', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Remind agents about pending follow-ups
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Auto-Reply Message Template</Label>
                  <Textarea
                    placeholder="Thank you for contacting support. We have received your request and will respond within our SLA timeframe."
                    value={getSetting('auto_reply_template', 'Thank you for contacting support. We have received your request and will respond within our SLA timeframe.')}
                    onChange={(e) => handleSettingChange('auto_reply_template', e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end pt-4 border-t">
            <Button 
              onClick={() => toast.success('Support settings saved')}
              disabled={isUpdating}
            >
              {isUpdating ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};