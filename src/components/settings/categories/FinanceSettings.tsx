import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  CreditCard, 
  FileText, 
  Calculator, 
  Building, 
  Mail, 
  Percent,
  Hash,
  Palette,
  Settings
} from 'lucide-react';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';

interface FinanceSettingsProps {
  workspaceId?: string;
}

export const FinanceSettings: React.FC<FinanceSettingsProps> = ({ workspaceId }) => {
  const { settings, getSetting, updateSetting, isUpdating } = useUnifiedSettings('finance', workspaceId);

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: 'workspace' });
  };

  return (
    <div className="space-y-6">
      {/* Currency & Regional Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Currency & Regional Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Default Currency</Label>
              <Select
                value={getSetting('default_currency', 'USD')}
                onValueChange={(value) => handleSettingChange('default_currency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD - US Dollar</SelectItem>
                  <SelectItem value="EUR">EUR - Euro</SelectItem>
                  <SelectItem value="GBP">GBP - British Pound</SelectItem>
                  <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
                  <SelectItem value="AUD">AUD - Australian Dollar</SelectItem>
                  <SelectItem value="JPY">JPY - Japanese Yen</SelectItem>
                  <SelectItem value="NGN">NGN - Nigerian Naira</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tax Rate (%)</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={getSetting('default_tax_rate', 0)}
                onChange={(e) => handleSettingChange('default_tax_rate', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Fiscal Year Start</Label>
              <Select
                value={getSetting('fiscal_year_start', 'january')}
                onValueChange={(value) => handleSettingChange('fiscal_year_start', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="january">January</SelectItem>
                  <SelectItem value="april">April</SelectItem>
                  <SelectItem value="july">July</SelectItem>
                  <SelectItem value="october">October</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Default Payment Terms (Days)</Label>
              <Input
                type="number"
                min="0"
                value={getSetting('default_payment_terms', 30)}
                onChange={(e) => handleSettingChange('default_payment_terms', parseInt(e.target.value) || 30)}
                placeholder="30"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invoice Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Invoice Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Invoice Number Prefix</Label>
              <Input
                value={getSetting('invoice_prefix', 'INV')}
                onChange={(e) => handleSettingChange('invoice_prefix', e.target.value)}
                placeholder="INV"
              />
            </div>

            <div className="space-y-2">
              <Label>Next Invoice Number</Label>
              <Input
                type="number"
                min="1"
                value={getSetting('next_invoice_number', 1000)}
                onChange={(e) => handleSettingChange('next_invoice_number', parseInt(e.target.value) || 1000)}
                placeholder="1000"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Quote Number Prefix</Label>
              <Input
                value={getSetting('quote_prefix', 'QUO')}
                onChange={(e) => handleSettingChange('quote_prefix', e.target.value)}
                placeholder="QUO"
              />
            </div>

            <div className="space-y-2">
              <Label>Receipt Number Prefix</Label>
              <Input
                value={getSetting('receipt_prefix', 'REC')}
                onChange={(e) => handleSettingChange('receipt_prefix', e.target.value)}
                placeholder="REC"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-increment Invoice Numbers</Label>
              <p className="text-sm text-muted-foreground">
                Automatically increment invoice numbers
              </p>
            </div>
            <Switch
              checked={getSetting('auto_increment_invoices', true)}
              onCheckedChange={(checked) => handleSettingChange('auto_increment_invoices', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Include Tax in Line Items</Label>
              <p className="text-sm text-muted-foreground">
                Show tax inclusive prices by default
              </p>
            </div>
            <Switch
              checked={getSetting('tax_inclusive', false)}
              onCheckedChange={(checked) => handleSettingChange('tax_inclusive', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment Gateway Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Payment Gateways
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Stripe Integration</Label>
              <p className="text-sm text-muted-foreground">
                Accept credit card payments via Stripe
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={getSetting('stripe_enabled', false) ? 'default' : 'secondary'}>
                {getSetting('stripe_enabled', false) ? 'Connected' : 'Not Connected'}
              </Badge>
              <Button variant="outline" size="sm">
                {getSetting('stripe_enabled', false) ? 'Configure' : 'Connect'}
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>PayPal Integration</Label>
              <p className="text-sm text-muted-foreground">
                Accept payments via PayPal
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={getSetting('paypal_enabled', false) ? 'default' : 'secondary'}>
                {getSetting('paypal_enabled', false) ? 'Connected' : 'Not Connected'}
              </Badge>
              <Button variant="outline" size="sm">
                {getSetting('paypal_enabled', false) ? 'Configure' : 'Connect'}
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Bank Transfer</Label>
              <p className="text-sm text-muted-foreground">
                Accept bank transfers and wire payments
              </p>
            </div>
            <Switch
              checked={getSetting('bank_transfer_enabled', true)}
              onCheckedChange={(checked) => handleSettingChange('bank_transfer_enabled', checked)}
            />
          </div>

          {getSetting('bank_transfer_enabled', true) && (
            <div className="space-y-2 pl-4 border-l-2 border-muted">
              <Label>Bank Transfer Instructions</Label>
              <Textarea
                value={getSetting('bank_transfer_instructions', '')}
                onChange={(e) => handleSettingChange('bank_transfer_instructions', e.target.value)}
                placeholder="Enter bank account details and payment instructions..."
                rows={4}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Company Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            Company Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input
                value={getSetting('company_name', '')}
                onChange={(e) => handleSettingChange('company_name', e.target.value)}
                placeholder="Your Company Name"
              />
            </div>

            <div className="space-y-2">
              <Label>Tax ID / VAT Number</Label>
              <Input
                value={getSetting('tax_id', '')}
                onChange={(e) => handleSettingChange('tax_id', e.target.value)}
                placeholder="Tax ID or VAT Number"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Company Address</Label>
            <Textarea
              value={getSetting('company_address', '')}
              onChange={(e) => handleSettingChange('company_address', e.target.value)}
              placeholder="Company address for invoices and receipts"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Company Phone</Label>
              <Input
                value={getSetting('company_phone', '')}
                onChange={(e) => handleSettingChange('company_phone', e.target.value)}
                placeholder="Company phone number"
              />
            </div>

            <div className="space-y-2">
              <Label>Company Email</Label>
              <Input
                type="email"
                value={getSetting('company_email', '')}
                onChange={(e) => handleSettingChange('company_email', e.target.value)}
                placeholder="finance@company.com"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Automation Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Automation & Reminders
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Automatic Payment Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Send payment reminders for overdue invoices
              </p>
            </div>
            <Switch
              checked={getSetting('auto_payment_reminders', true)}
              onCheckedChange={(checked) => handleSettingChange('auto_payment_reminders', checked)}
            />
          </div>

          {getSetting('auto_payment_reminders', true) && (
            <div className="space-y-4 pl-4 border-l-2 border-muted">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>First Reminder (Days)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={getSetting('first_reminder_days', 7)}
                    onChange={(e) => handleSettingChange('first_reminder_days', parseInt(e.target.value) || 7)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Second Reminder (Days)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={getSetting('second_reminder_days', 14)}
                    onChange={(e) => handleSettingChange('second_reminder_days', parseInt(e.target.value) || 14)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Final Notice (Days)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={getSetting('final_notice_days', 30)}
                    onChange={(e) => handleSettingChange('final_notice_days', parseInt(e.target.value) || 30)}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Late Payment Fees</Label>
              <p className="text-sm text-muted-foreground">
                Automatically add late payment fees
              </p>
            </div>
            <Switch
              checked={getSetting('late_payment_fees', false)}
              onCheckedChange={(checked) => handleSettingChange('late_payment_fees', checked)}
            />
          </div>

          {getSetting('late_payment_fees', false) && (
            <div className="space-y-2 pl-4 border-l-2 border-muted">
              <Label>Late Fee Amount (%)</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={getSetting('late_fee_percentage', 1.5)}
                onChange={(e) => handleSettingChange('late_fee_percentage', parseFloat(e.target.value) || 1.5)}
                placeholder="1.5"
              />
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Recurring Invoice Generation</Label>
              <p className="text-sm text-muted-foreground">
                Automatically generate recurring invoices
              </p>
            </div>
            <Switch
              checked={getSetting('auto_recurring_invoices', true)}
              onCheckedChange={(checked) => handleSettingChange('auto_recurring_invoices', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* PDF Template Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            PDF Template Customization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Template Theme</Label>
              <Select
                value={getSetting('pdf_template_theme', 'professional')}
                onValueChange={(value) => handleSettingChange('pdf_template_theme', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="modern">Modern</SelectItem>
                  <SelectItem value="classic">Classic</SelectItem>
                  <SelectItem value="minimalist">Minimalist</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Primary Color</Label>
              <Input
                type="color"
                value={getSetting('pdf_primary_color', '#3b82f6')}
                onChange={(e) => handleSettingChange('pdf_primary_color', e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Include Company Logo</Label>
              <p className="text-sm text-muted-foreground">
                Display company logo on invoices and receipts
              </p>
            </div>
            <Switch
              checked={getSetting('include_company_logo', true)}
              onCheckedChange={(checked) => handleSettingChange('include_company_logo', checked)}
            />
          </div>

          <div className="space-y-2">
            <Label>Footer Text</Label>
            <Textarea
              value={getSetting('pdf_footer_text', 'Thank you for your business!')}
              onChange={(e) => handleSettingChange('pdf_footer_text', e.target.value)}
              placeholder="Custom footer text for PDF documents"
              rows={2}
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