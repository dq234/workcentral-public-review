import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';
import { Users, UserCheck, Target, Workflow, Settings, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface CRMSettingsProps {
  workspaceId?: string;
}

export const CRMSettings: React.FC<CRMSettingsProps> = ({ workspaceId }) => {
  const { getSetting, updateSetting, isUpdating } = useUnifiedSettings('crm', workspaceId);
  const [customStages, setCustomStages] = useState<string[]>(
    getSetting('pipeline_stages', ['Prospect', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'])
  );
  const [newStage, setNewStage] = useState('');

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: workspaceId ? 'workspace' : 'user' });
  };

  const addCustomStage = () => {
    if (newStage.trim() && !customStages.includes(newStage.trim())) {
      const updatedStages = [...customStages, newStage.trim()];
      setCustomStages(updatedStages);
      handleSettingChange('pipeline_stages', updatedStages);
      setNewStage('');
      toast.success('Pipeline stage added');
    }
  };

  const removeCustomStage = (stageToRemove: string) => {
    const updatedStages = customStages.filter(stage => stage !== stageToRemove);
    setCustomStages(updatedStages);
    handleSettingChange('pipeline_stages', updatedStages);
    toast.success('Pipeline stage removed');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            CRM Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="contacts" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="contacts">Contacts</TabsTrigger>
              <TabsTrigger value="leads">Leads</TabsTrigger>
              <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
              <TabsTrigger value="automation">Automation</TabsTrigger>
            </TabsList>

            <TabsContent value="contacts" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <UserCheck className="h-5 w-5" />
                  Contact Management
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Default Contact Source</Label>
                    <Select
                      value={getSetting('default_contact_source', 'manual')}
                      onValueChange={(value) => handleSettingChange('default_contact_source', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manual Entry</SelectItem>
                        <SelectItem value="website">Website Form</SelectItem>
                        <SelectItem value="email">Email Import</SelectItem>
                        <SelectItem value="linkedin">LinkedIn</SelectItem>
                        <SelectItem value="referral">Referral</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Contact Scoring Method</Label>
                    <Select
                      value={getSetting('contact_scoring_method', 'manual')}
                      onValueChange={(value) => handleSettingChange('contact_scoring_method', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manual Scoring</SelectItem>
                        <SelectItem value="activity">Activity Based</SelectItem>
                        <SelectItem value="engagement">Engagement Based</SelectItem>
                        <SelectItem value="hybrid">Hybrid Model</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Duplicate Detection</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_duplicate_detection', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_duplicate_detection', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Automatically detect and prevent duplicate contacts
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Auto Data Enrichment</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_data_enrichment', false)}
                        onCheckedChange={(checked) => handleSettingChange('enable_data_enrichment', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Automatically enrich contact data from external sources
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="leads" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Lead Management
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Lead Assignment Method</Label>
                    <Select
                      value={getSetting('lead_assignment_method', 'round_robin')}
                      onValueChange={(value) => handleSettingChange('lead_assignment_method', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manual Assignment</SelectItem>
                        <SelectItem value="round_robin">Round Robin</SelectItem>
                        <SelectItem value="territory">Territory Based</SelectItem>
                        <SelectItem value="workload">Workload Based</SelectItem>
                        <SelectItem value="skill">Skill Based</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Lead Qualification Framework</Label>
                    <Select
                      value={getSetting('lead_qualification_framework', 'bant')}
                      onValueChange={(value) => handleSettingChange('lead_qualification_framework', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bant">BANT (Budget, Authority, Need, Timeline)</SelectItem>
                        <SelectItem value="meddic">MEDDIC</SelectItem>
                        <SelectItem value="challanger">Challenger Sale</SelectItem>
                        <SelectItem value="custom">Custom Framework</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Hot Lead Threshold (Score)</Label>
                    <Input
                      type="number"
                      value={getSetting('hot_lead_threshold', 80)}
                      onChange={(e) => handleSettingChange('hot_lead_threshold', parseInt(e.target.value))}
                      min="0"
                      max="100"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Lead Aging (Days)</Label>
                    <Input
                      type="number"
                      value={getSetting('lead_aging_days', 30)}
                      onChange={(e) => handleSettingChange('lead_aging_days', parseInt(e.target.value))}
                      min="1"
                      max="365"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Auto Lead Nurturing</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_lead_nurturing', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_lead_nurturing', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Automatically nurture leads with email sequences
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Lead Conversion Tracking</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_conversion_tracking', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_conversion_tracking', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Track lead conversion metrics and sources
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="pipeline" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Workflow className="h-5 w-5" />
                  Sales Pipeline Configuration
                </h3>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Pipeline Stages</Label>
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {customStages.map((stage, index) => (
                          <Badge key={index} variant="outline" className="flex items-center gap-1">
                            {stage}
                            <button
                              onClick={() => removeCustomStage(stage)}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Add custom stage"
                          value={newStage}
                          onChange={(e) => setNewStage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && addCustomStage()}
                        />
                        <Button onClick={addCustomStage} size="sm">
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Deal Probability Method</Label>
                      <Select
                        value={getSetting('deal_probability_method', 'stage_based')}
                        onValueChange={(value) => handleSettingChange('deal_probability_method', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="stage_based">Stage Based</SelectItem>
                          <SelectItem value="manual">Manual Entry</SelectItem>
                          <SelectItem value="ai_predicted">AI Predicted</SelectItem>
                          <SelectItem value="historical">Historical Data</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Forecast Period (Months)</Label>
                      <Input
                        type="number"
                        value={getSetting('forecast_period_months', 3)}
                        onChange={(e) => handleSettingChange('forecast_period_months', parseInt(e.target.value))}
                        min="1"
                        max="12"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Pipeline Velocity Tracking</Label>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={getSetting('enable_velocity_tracking', true)}
                          onCheckedChange={(checked) => handleSettingChange('enable_velocity_tracking', checked)}
                        />
                        <span className="text-sm text-muted-foreground">
                          Track time spent in each pipeline stage
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Weighted Pipeline</Label>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={getSetting('enable_weighted_pipeline', true)}
                          onCheckedChange={(checked) => handleSettingChange('enable_weighted_pipeline', checked)}
                        />
                        <span className="text-sm text-muted-foreground">
                          Use stage probabilities for forecasting
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="automation" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  CRM Automation
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Auto Task Creation</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_auto_tasks', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_auto_tasks', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Automatically create follow-up tasks
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Email Sync</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_email_sync', false)}
                        onCheckedChange={(checked) => handleSettingChange('enable_email_sync', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Sync emails with CRM contacts
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Activity Logging</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_activity_logging', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_activity_logging', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Automatically log all CRM activities
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Smart Notifications</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_smart_notifications', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_smart_notifications', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Get intelligent notifications for important events
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Deal Alerts Threshold</Label>
                    <Input
                      type="number"
                      value={getSetting('deal_alert_threshold', 10000)}
                      onChange={(e) => handleSettingChange('deal_alert_threshold', parseInt(e.target.value))}
                      min="0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Inactivity Alert (Days)</Label>
                    <Input
                      type="number"
                      value={getSetting('inactivity_alert_days', 7)}
                      onChange={(e) => handleSettingChange('inactivity_alert_days', parseInt(e.target.value))}
                      min="1"
                      max="30"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end pt-4 border-t">
            <Button 
              onClick={() => toast.success('CRM settings saved')}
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