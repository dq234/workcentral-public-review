import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Scale, FileText, Shield, Clock, Globe, AlertTriangle } from 'lucide-react';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';

interface LegalSettingsProps {
  workspaceId?: string;
}

export const LegalSettings: React.FC<LegalSettingsProps> = ({ workspaceId }) => {
  const { getSetting, updateSetting, isUpdating } = useUnifiedSettings('legal', workspaceId);

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: workspaceId ? 'workspace' : 'user' });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-4 w-4" />
            Legal Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="compliance" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="compliance">Compliance</TabsTrigger>
              <TabsTrigger value="contracts">Contracts</TabsTrigger>
              <TabsTrigger value="privacy">Data Privacy</TabsTrigger>
              <TabsTrigger value="retention">Retention</TabsTrigger>
            </TabsList>

            <TabsContent value="compliance" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Regulatory Compliance
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Primary Jurisdiction</Label>
                  <Select
                    value={getSetting('primary_jurisdiction', 'us')}
                    onValueChange={(value) => handleSettingChange('primary_jurisdiction', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="us">United States</SelectItem>
                      <SelectItem value="eu">European Union</SelectItem>
                      <SelectItem value="uk">United Kingdom</SelectItem>
                      <SelectItem value="ca">Canada</SelectItem>
                      <SelectItem value="au">Australia</SelectItem>
                      <SelectItem value="ng">Nigeria</SelectItem>
                      <SelectItem value="za">South Africa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Industry Compliance Standards</Label>
                  <Select
                    value={getSetting('compliance_standard', 'none')}
                    onValueChange={(value) => handleSettingChange('compliance_standard', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="hipaa">HIPAA</SelectItem>
                      <SelectItem value="sox">SOX</SelectItem>
                      <SelectItem value="pci_dss">PCI-DSS</SelectItem>
                      <SelectItem value="iso27001">ISO 27001</SelectItem>
                      <SelectItem value="gdpr">GDPR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>GDPR Compliance Mode</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('gdpr_enabled', false)}
                      onCheckedChange={(checked) => handleSettingChange('gdpr_enabled', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Enable GDPR data processing controls
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Cookie Consent Banner</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('cookie_consent_enabled', true)}
                      onCheckedChange={(checked) => handleSettingChange('cookie_consent_enabled', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Show cookie consent banner to visitors
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Data Processing Agreement</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('dpa_required', false)}
                      onCheckedChange={(checked) => handleSettingChange('dpa_required', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Require DPA for data processors
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Compliance Audit Schedule</Label>
                  <Select
                    value={getSetting('audit_schedule', 'annual')}
                    onValueChange={(value) => handleSettingChange('audit_schedule', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="semi_annual">Semi-Annual</SelectItem>
                      <SelectItem value="annual">Annual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="contracts" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Contract Management
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Contract Duration (Months)</Label>
                  <Input
                    type="number"
                    value={getSetting('default_contract_duration', 12)}
                    onChange={(e) => handleSettingChange('default_contract_duration', parseInt(e.target.value))}
                    min="1"
                    max="60"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Contract Renewal Notice (Days)</Label>
                  <Input
                    type="number"
                    value={getSetting('renewal_notice_days', 30)}
                    onChange={(e) => handleSettingChange('renewal_notice_days', parseInt(e.target.value))}
                    min="7"
                    max="90"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Contract Approval Workflow</Label>
                  <Select
                    value={getSetting('contract_approval', 'manager')}
                    onValueChange={(value) => handleSettingChange('contract_approval', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto Approve</SelectItem>
                      <SelectItem value="manager">Manager Approval</SelectItem>
                      <SelectItem value="legal_team">Legal Team Review</SelectItem>
                      <SelectItem value="multi_level">Multi-Level Approval</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>E-Signature Provider</Label>
                  <Select
                    value={getSetting('esignature_provider', 'internal')}
                    onValueChange={(value) => handleSettingChange('esignature_provider', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="internal">Internal</SelectItem>
                      <SelectItem value="docusign">DocuSign</SelectItem>
                      <SelectItem value="hellosign">HelloSign</SelectItem>
                      <SelectItem value="adobe_sign">Adobe Sign</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Auto Renewal</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('auto_renewal', false)}
                      onCheckedChange={(checked) => handleSettingChange('auto_renewal', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Automatically renew expiring contracts
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Version Control</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('contract_versioning', true)}
                      onCheckedChange={(checked) => handleSettingChange('contract_versioning', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Track all contract revisions
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Default Contract Terms</Label>
                <Textarea
                  value={getSetting('default_contract_terms', '')}
                  onChange={(e) => handleSettingChange('default_contract_terms', e.target.value)}
                  placeholder="Enter standard contract terms and conditions..."
                  rows={4}
                />
              </div>
            </TabsContent>

            <TabsContent value="privacy" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Data Privacy
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Data Subject Access Requests</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('dsar_enabled', true)}
                      onCheckedChange={(checked) => handleSettingChange('dsar_enabled', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Allow users to request their data
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>DSAR Response Time (Days)</Label>
                  <Input
                    type="number"
                    value={getSetting('dsar_response_days', 30)}
                    onChange={(e) => handleSettingChange('dsar_response_days', parseInt(e.target.value))}
                    min="1"
                    max="90"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Right to Erasure</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('right_to_erasure', true)}
                      onCheckedChange={(checked) => handleSettingChange('right_to_erasure', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Allow users to request data deletion
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Data Portability</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('data_portability', true)}
                      onCheckedChange={(checked) => handleSettingChange('data_portability', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Allow users to export their data
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Consent Management</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('consent_management', true)}
                      onCheckedChange={(checked) => handleSettingChange('consent_management', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Track and manage user consent records
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Data Anonymization</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('data_anonymization', false)}
                      onCheckedChange={(checked) => handleSettingChange('data_anonymization', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Anonymize data for analytics and reporting
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Privacy Policy URL</Label>
                <Input
                  value={getSetting('privacy_policy_url', '')}
                  onChange={(e) => handleSettingChange('privacy_policy_url', e.target.value)}
                  placeholder="https://yourcompany.com/privacy"
                />
              </div>

              <div className="space-y-2">
                <Label>Terms of Service URL</Label>
                <Input
                  value={getSetting('terms_of_service_url', '')}
                  onChange={(e) => handleSettingChange('terms_of_service_url', e.target.value)}
                  placeholder="https://yourcompany.com/terms"
                />
              </div>
            </TabsContent>

            <TabsContent value="retention" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Document Retention
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Retention Period</Label>
                  <Select
                    value={getSetting('default_retention_period', '7_years')}
                    onValueChange={(value) => handleSettingChange('default_retention_period', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1_year">1 Year</SelectItem>
                      <SelectItem value="3_years">3 Years</SelectItem>
                      <SelectItem value="5_years">5 Years</SelectItem>
                      <SelectItem value="7_years">7 Years</SelectItem>
                      <SelectItem value="10_years">10 Years</SelectItem>
                      <SelectItem value="indefinite">Indefinite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Financial Records Retention</Label>
                  <Select
                    value={getSetting('financial_retention', '7_years')}
                    onValueChange={(value) => handleSettingChange('financial_retention', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5_years">5 Years</SelectItem>
                      <SelectItem value="7_years">7 Years</SelectItem>
                      <SelectItem value="10_years">10 Years</SelectItem>
                      <SelectItem value="indefinite">Indefinite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Employee Records Retention</Label>
                  <Select
                    value={getSetting('employee_retention', '5_years')}
                    onValueChange={(value) => handleSettingChange('employee_retention', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3_years">3 Years After Termination</SelectItem>
                      <SelectItem value="5_years">5 Years After Termination</SelectItem>
                      <SelectItem value="7_years">7 Years After Termination</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Communication Records</Label>
                  <Select
                    value={getSetting('communication_retention', '3_years')}
                    onValueChange={(value) => handleSettingChange('communication_retention', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1_year">1 Year</SelectItem>
                      <SelectItem value="3_years">3 Years</SelectItem>
                      <SelectItem value="5_years">5 Years</SelectItem>
                      <SelectItem value="7_years">7 Years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Auto-Delete Expired Records</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('auto_delete_expired', false)}
                      onCheckedChange={(checked) => handleSettingChange('auto_delete_expired', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Automatically delete records past retention period
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Legal Hold Support</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('legal_hold_enabled', true)}
                      onCheckedChange={(checked) => handleSettingChange('legal_hold_enabled', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Prevent deletion of documents under legal hold
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Retention Alerts</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('retention_alerts', true)}
                      onCheckedChange={(checked) => handleSettingChange('retention_alerts', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Notify before records are scheduled for deletion
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Retention Alert Lead Time (Days)</Label>
                  <Input
                    type="number"
                    value={getSetting('retention_alert_days', 30)}
                    onChange={(e) => handleSettingChange('retention_alert_days', parseInt(e.target.value))}
                    min="7"
                    max="90"
                  />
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
