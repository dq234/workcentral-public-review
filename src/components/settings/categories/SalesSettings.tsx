import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrendingUp, Target, Percent, Calendar, Bell, BarChart3 } from 'lucide-react';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';

interface SalesSettingsProps {
  workspaceId?: string;
}

export const SalesSettings: React.FC<SalesSettingsProps> = ({ workspaceId }) => {
  const { settings, getSetting, updateSetting, isUpdating } = useUnifiedSettings('sales', workspaceId);

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: 'workspace' });
  };

  return (
    <div className="space-y-6">
      {/* Pipeline Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Sales Pipeline Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Default Deal Stage</Label>
              <p className="text-sm text-muted-foreground">
                Initial stage for new deals
              </p>
            </div>
            <Select
              value={getSetting('default_deal_stage', 'lead')}
              onValueChange={(value) => handleSettingChange('default_deal_stage', value)}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="lead">Lead</SelectItem>
                <SelectItem value="qualified">Qualified</SelectItem>
                <SelectItem value="proposal">Proposal</SelectItem>
                <SelectItem value="negotiation">Negotiation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-advance Deals</Label>
              <p className="text-sm text-muted-foreground">
                Automatically move deals based on activities
              </p>
            </div>
            <Switch
              checked={getSetting('auto_advance_deals', false)}
              onCheckedChange={(checked) => handleSettingChange('auto_advance_deals', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Deal Value Required</Label>
              <p className="text-sm text-muted-foreground">
                Require deal value to be set
              </p>
            </div>
            <Switch
              checked={getSetting('deal_value_required', true)}
              onCheckedChange={(checked) => handleSettingChange('deal_value_required', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Expected Close Date Required</Label>
              <p className="text-sm text-muted-foreground">
                Require expected close date for deals
              </p>
            </div>
            <Switch
              checked={getSetting('close_date_required', true)}
              onCheckedChange={(checked) => handleSettingChange('close_date_required', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Deal Aging Threshold (Days)</Label>
              <p className="text-sm text-muted-foreground">
                Flag deals that haven't moved in X days
              </p>
            </div>
            <Input
              type="number"
              min="1"
              className="w-24"
              value={getSetting('deal_aging_threshold', 30)}
              onChange={(e) => handleSettingChange('deal_aging_threshold', parseInt(e.target.value) || 30)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Quotas & Targets */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Quotas & Targets
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Default Monthly Quota</Label>
              <Input
                type="number"
                min="0"
                value={getSetting('default_monthly_quota', 50000)}
                onChange={(e) => handleSettingChange('default_monthly_quota', parseInt(e.target.value) || 50000)}
                placeholder="50000"
              />
            </div>

            <div className="space-y-2">
              <Label>Default Quarterly Quota</Label>
              <Input
                type="number"
                min="0"
                value={getSetting('default_quarterly_quota', 150000)}
                onChange={(e) => handleSettingChange('default_quarterly_quota', parseInt(e.target.value) || 150000)}
                placeholder="150000"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Quota Period</Label>
              <p className="text-sm text-muted-foreground">
                Default quota measurement period
              </p>
            </div>
            <Select
              value={getSetting('quota_period', 'monthly')}
              onValueChange={(value) => handleSettingChange('quota_period', value)}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Track Individual Quotas</Label>
              <p className="text-sm text-muted-foreground">
                Set individual quotas for team members
              </p>
            </div>
            <Switch
              checked={getSetting('individual_quotas', true)}
              onCheckedChange={(checked) => handleSettingChange('individual_quotas', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Quota Warning Threshold (%)</Label>
              <p className="text-sm text-muted-foreground">
                Alert when quota achievement falls below
              </p>
            </div>
            <Input
              type="number"
              min="0"
              max="100"
              className="w-24"
              value={getSetting('quota_warning_threshold', 80)}
              onChange={(e) => handleSettingChange('quota_warning_threshold', parseInt(e.target.value) || 80)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Commission Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Percent className="h-4 w-4" />
            Commission Structure
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Commission Tracking</Label>
              <p className="text-sm text-muted-foreground">
                Track and calculate commissions
              </p>
            </div>
            <Switch
              checked={getSetting('enable_commissions', true)}
              onCheckedChange={(checked) => handleSettingChange('enable_commissions', checked)}
            />
          </div>

          {getSetting('enable_commissions', true) && (
            <div className="space-y-4 pl-4 border-l-2 border-muted">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Commission Rate (%)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={getSetting('default_commission_rate', 5)}
                    onChange={(e) => handleSettingChange('default_commission_rate', parseFloat(e.target.value) || 5)}
                    placeholder="5.0"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Commission Calculation</Label>
                  <Select
                    value={getSetting('commission_calculation', 'deal_value')}
                    onValueChange={(value) => handleSettingChange('commission_calculation', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="deal_value">Deal Value</SelectItem>
                      <SelectItem value="profit_margin">Profit Margin</SelectItem>
                      <SelectItem value="gross_revenue">Gross Revenue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Tiered Commission Structure</Label>
                  <p className="text-sm text-muted-foreground">
                    Use different rates based on performance
                  </p>
                </div>
                <Switch
                  checked={getSetting('tiered_commissions', false)}
                  onCheckedChange={(checked) => handleSettingChange('tiered_commissions', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Commission on Recurring Revenue</Label>
                  <p className="text-sm text-muted-foreground">
                    Pay commission on subscription renewals
                  </p>
                </div>
                <Switch
                  checked={getSetting('recurring_commissions', false)}
                  onCheckedChange={(checked) => handleSettingChange('recurring_commissions', checked)}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Forecasting */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Sales Forecasting
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Sales Forecasting</Label>
              <p className="text-sm text-muted-foreground">
                Generate automated sales forecasts
              </p>
            </div>
            <Switch
              checked={getSetting('enable_forecasting', true)}
              onCheckedChange={(checked) => handleSettingChange('enable_forecasting', checked)}
            />
          </div>

          {getSetting('enable_forecasting', true) && (
            <div className="space-y-4 pl-4 border-l-2 border-muted">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Forecast Period</Label>
                  <p className="text-sm text-muted-foreground">
                    Default forecasting time horizon
                  </p>
                </div>
                <Select
                  value={getSetting('forecast_period', '3_months')}
                  onValueChange={(value) => handleSettingChange('forecast_period', value)}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1_month">1 Month</SelectItem>
                    <SelectItem value="3_months">3 Months</SelectItem>
                    <SelectItem value="6_months">6 Months</SelectItem>
                    <SelectItem value="12_months">12 Months</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Forecast Method</Label>
                  <p className="text-sm text-muted-foreground">
                    Algorithm for forecast calculation
                  </p>
                </div>
                <Select
                  value={getSetting('forecast_method', 'weighted_pipeline')}
                  onValueChange={(value) => handleSettingChange('forecast_method', value)}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weighted_pipeline">Weighted Pipeline</SelectItem>
                    <SelectItem value="historical_trends">Historical Trends</SelectItem>
                    <SelectItem value="ai_prediction">AI Prediction</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Include Probability Weighting</Label>
                  <p className="text-sm text-muted-foreground">
                    Use deal probability in forecasts
                  </p>
                </div>
                <Switch
                  checked={getSetting('probability_weighting', true)}
                  onCheckedChange={(checked) => handleSettingChange('probability_weighting', checked)}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Activity Tracking
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Minimum Daily Activities</Label>
              <p className="text-sm text-muted-foreground">
                Required activities per salesperson per day
              </p>
            </div>
            <Input
              type="number"
              min="0"
              className="w-24"
              value={getSetting('min_daily_activities', 5)}
              onChange={(e) => handleSettingChange('min_daily_activities', parseInt(e.target.value) || 5)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Activity Scoring</Label>
              <p className="text-sm text-muted-foreground">
                Score activities based on type and outcome
              </p>
            </div>
            <Switch
              checked={getSetting('activity_scoring', true)}
              onCheckedChange={(checked) => handleSettingChange('activity_scoring', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-log Email Activities</Label>
              <p className="text-sm text-muted-foreground">
                Automatically track email interactions
              </p>
            </div>
            <Switch
              checked={getSetting('auto_log_emails', true)}
              onCheckedChange={(checked) => handleSettingChange('auto_log_emails', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-log Call Activities</Label>
              <p className="text-sm text-muted-foreground">
                Automatically track phone calls
              </p>
            </div>
            <Switch
              checked={getSetting('auto_log_calls', false)}
              onCheckedChange={(checked) => handleSettingChange('auto_log_calls', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notifications & Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications & Alerts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Deal Stage Change Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Notify when deals move between stages
              </p>
            </div>
            <Switch
              checked={getSetting('stage_change_alerts', true)}
              onCheckedChange={(checked) => handleSettingChange('stage_change_alerts', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Quota Achievement Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Notify when quotas are met or at risk
              </p>
            </div>
            <Switch
              checked={getSetting('quota_alerts', true)}
              onCheckedChange={(checked) => handleSettingChange('quota_alerts', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Overdue Activity Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Remind about overdue follow-ups
              </p>
            </div>
            <Switch
              checked={getSetting('overdue_reminders', true)}
              onCheckedChange={(checked) => handleSettingChange('overdue_reminders', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Daily Digest Reports</Label>
              <p className="text-sm text-muted-foreground">
                Send daily sales activity summaries
              </p>
            </div>
            <Switch
              checked={getSetting('daily_digest', false)}
              onCheckedChange={(checked) => handleSettingChange('daily_digest', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Actions */}
      <div className="flex justify-end gap-2 pt-4">
        <Button variant="outline" disabled={isUpdating}>
          Reset to Defaults
        </Button>
        <Button disabled={isUpdating}>
          {isUpdating ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
};