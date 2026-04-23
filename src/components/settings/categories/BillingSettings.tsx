import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Receipt, Bell, TrendingUp, Shield, Settings } from 'lucide-react';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';

interface BillingSettingsProps {
  workspaceId?: string;
}

export const BillingSettings: React.FC<BillingSettingsProps> = ({ workspaceId }) => {
  const { getSetting, updateSetting, isUpdating } = useUnifiedSettings('billing', workspaceId);

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: workspaceId ? 'workspace' : 'user' });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Billing Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="subscription" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="subscription">Subscription</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="invoicing">Invoicing</TabsTrigger>
              <TabsTrigger value="alerts">Alerts & Usage</TabsTrigger>
            </TabsList>

            <TabsContent value="subscription" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Subscription Management
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Billing Cycle</Label>
                  <Select
                    value={getSetting('billing_cycle', 'monthly')}
                    onValueChange={(value) => handleSettingChange('billing_cycle', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="semi_annual">Semi-Annual</SelectItem>
                      <SelectItem value="annual">Annual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Grace Period (Days)</Label>
                  <Input
                    type="number"
                    value={getSetting('grace_period_days', 7)}
                    onChange={(e) => handleSettingChange('grace_period_days', parseInt(e.target.value))}
                    min="0"
                    max="30"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Auto-Renew Subscriptions</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('auto_renew', true)}
                      onCheckedChange={(checked) => handleSettingChange('auto_renew', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Automatically renew subscriptions at end of term
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Prorated Billing</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('prorated_billing', true)}
                      onCheckedChange={(checked) => handleSettingChange('prorated_billing', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Prorate charges for mid-cycle plan changes
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Trial Period (Days)</Label>
                  <Input
                    type="number"
                    value={getSetting('trial_period_days', 14)}
                    onChange={(e) => handleSettingChange('trial_period_days', parseInt(e.target.value))}
                    min="0"
                    max="90"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Downgrade Policy</Label>
                  <Select
                    value={getSetting('downgrade_policy', 'end_of_period')}
                    onValueChange={(value) => handleSettingChange('downgrade_policy', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="immediate">Immediate</SelectItem>
                      <SelectItem value="end_of_period">End of Billing Period</SelectItem>
                      <SelectItem value="with_refund">Immediate with Refund</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="payments" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Methods
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Accept Credit Cards</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('accept_credit_cards', true)}
                      onCheckedChange={(checked) => handleSettingChange('accept_credit_cards', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Visa, Mastercard, Amex, Discover
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Accept Bank Transfers</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('accept_bank_transfers', true)}
                      onCheckedChange={(checked) => handleSettingChange('accept_bank_transfers', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      ACH, wire transfers, direct debit
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Accept Digital Wallets</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('accept_digital_wallets', false)}
                      onCheckedChange={(checked) => handleSettingChange('accept_digital_wallets', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Apple Pay, Google Pay
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Payment Retry Attempts</Label>
                  <Select
                    value={getSetting('payment_retry_attempts', '3')}
                    onValueChange={(value) => handleSettingChange('payment_retry_attempts', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 attempt</SelectItem>
                      <SelectItem value="3">3 attempts</SelectItem>
                      <SelectItem value="5">5 attempts</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Retry Interval (Days)</Label>
                  <Input
                    type="number"
                    value={getSetting('payment_retry_interval', 3)}
                    onChange={(e) => handleSettingChange('payment_retry_interval', parseInt(e.target.value))}
                    min="1"
                    max="7"
                  />
                </div>

                <div className="space-y-2">
                  <Label>PCI Compliance Mode</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('pci_compliance', true)}
                      onCheckedChange={(checked) => handleSettingChange('pci_compliance', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Enforce PCI-DSS compliant payment handling
                    </span>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="invoicing" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                Invoice Settings
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Auto-Generate Invoices</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('auto_generate_invoices', true)}
                      onCheckedChange={(checked) => handleSettingChange('auto_generate_invoices', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Automatically generate invoices on billing date
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Auto-Send Invoices</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('auto_send_invoices', true)}
                      onCheckedChange={(checked) => handleSettingChange('auto_send_invoices', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Email invoices automatically when generated
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Invoice Due Days</Label>
                  <Input
                    type="number"
                    value={getSetting('invoice_due_days', 30)}
                    onChange={(e) => handleSettingChange('invoice_due_days', parseInt(e.target.value))}
                    min="1"
                    max="90"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Invoice Numbering Format</Label>
                  <Select
                    value={getSetting('invoice_format', 'INV-YYYY-NNNN')}
                    onValueChange={(value) => handleSettingChange('invoice_format', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INV-YYYY-NNNN">INV-2024-0001</SelectItem>
                      <SelectItem value="INV-NNNNNN">INV-000001</SelectItem>
                      <SelectItem value="YYYYMMDD-NNN">20241225-001</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Include Tax Breakdown</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('tax_breakdown', true)}
                      onCheckedChange={(checked) => handleSettingChange('tax_breakdown', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Show detailed tax breakdown on invoices
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Credit Note Support</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('credit_notes_enabled', true)}
                      onCheckedChange={(checked) => handleSettingChange('credit_notes_enabled', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Allow issuing credit notes for refunds
                    </span>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="alerts" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Alerts & Usage Tracking
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Payment Failed Notifications</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('payment_failed_alerts', true)}
                      onCheckedChange={(checked) => handleSettingChange('payment_failed_alerts', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Notify on failed payment attempts
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Upcoming Renewal Reminders</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('renewal_reminders', true)}
                      onCheckedChange={(checked) => handleSettingChange('renewal_reminders', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Send reminders before subscription renewal
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Renewal Reminder Days Before</Label>
                  <Input
                    type="number"
                    value={getSetting('renewal_reminder_days', 7)}
                    onChange={(e) => handleSettingChange('renewal_reminder_days', parseInt(e.target.value))}
                    min="1"
                    max="30"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Usage Threshold Alert (%)</Label>
                  <Input
                    type="number"
                    value={getSetting('usage_threshold', 80)}
                    onChange={(e) => handleSettingChange('usage_threshold', parseInt(e.target.value))}
                    min="50"
                    max="100"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Overage Billing</Label>
                  <Select
                    value={getSetting('overage_handling', 'block')}
                    onValueChange={(value) => handleSettingChange('overage_handling', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="block">Block at Limit</SelectItem>
                      <SelectItem value="charge">Charge Overage Fees</SelectItem>
                      <SelectItem value="auto_upgrade">Auto-Upgrade Plan</SelectItem>
                      <SelectItem value="notify">Notify Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Spending Alerts</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('spending_alerts', true)}
                      onCheckedChange={(checked) => handleSettingChange('spending_alerts', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Alert when spending exceeds budget thresholds
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Monthly Spending Limit</Label>
                  <Input
                    type="number"
                    value={getSetting('monthly_spending_limit', 0)}
                    onChange={(e) => handleSettingChange('monthly_spending_limit', parseInt(e.target.value))}
                    min="0"
                    placeholder="0 = No Limit"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Invoice Receipt Emails</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('receipt_emails', true)}
                      onCheckedChange={(checked) => handleSettingChange('receipt_emails', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Send email receipts for all payments
                    </span>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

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
