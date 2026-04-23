import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';
import { UserCheck, Users, Calendar, TrendingUp, FileText, Award } from 'lucide-react';
import { toast } from 'sonner';

interface HRSettingsProps {
  workspaceId?: string;
}

export const HRSettings: React.FC<HRSettingsProps> = ({ workspaceId }) => {
  const { getSetting, updateSetting, isUpdating } = useUnifiedSettings('hr', workspaceId);

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: workspaceId ? 'workspace' : 'user' });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-4 w-4" />
            HR Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="employees" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="employees">Employees</TabsTrigger>
              <TabsTrigger value="recruitment">Recruitment</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="policies">Policies</TabsTrigger>
              <TabsTrigger value="benefits">Benefits</TabsTrigger>
            </TabsList>

            <TabsContent value="employees" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Employee Management
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Employee ID Format</Label>
                    <Select
                      value={getSetting('employee_id_format', 'EMP-YYYY-NNNN')}
                      onValueChange={(value) => handleSettingChange('employee_id_format', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="EMP-YYYY-NNNN">EMP-2024-0001</SelectItem>
                        <SelectItem value="EMP-NNNN">EMP-0001</SelectItem>
                        <SelectItem value="YYYY-NNNN">2024-0001</SelectItem>
                        <SelectItem value="NNNNNN">000001</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Probation Period (Months)</Label>
                    <Input
                      type="number"
                      value={getSetting('probation_period_months', 3)}
                      onChange={(e) => handleSettingChange('probation_period_months', parseInt(e.target.value))}
                      min="1"
                      max="12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Notice Period (Weeks)</Label>
                    <Input
                      type="number"
                      value={getSetting('notice_period_weeks', 2)}
                      onChange={(e) => handleSettingChange('notice_period_weeks', parseInt(e.target.value))}
                      min="1"
                      max="12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Working Days Per Week</Label>
                    <Input
                      type="number"
                      value={getSetting('working_days_per_week', 5)}
                      onChange={(e) => handleSettingChange('working_days_per_week', parseInt(e.target.value))}
                      min="1"
                      max="7"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Standard Working Hours Per Day</Label>
                    <Input
                      type="number"
                      value={getSetting('standard_working_hours', 8)}
                      onChange={(e) => handleSettingChange('standard_working_hours', parseInt(e.target.value))}
                      min="1"
                      max="12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Annual Leave Days</Label>
                    <Input
                      type="number"
                      value={getSetting('annual_leave_days', 25)}
                      onChange={(e) => handleSettingChange('annual_leave_days', parseInt(e.target.value))}
                      min="1"
                      max="50"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Self-Service Portal</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_self_service', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_self_service', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Allow employees to update their own information
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Salary Transparency</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_salary_transparency', false)}
                        onCheckedChange={(checked) => handleSettingChange('enable_salary_transparency', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Display salary ranges in job postings
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Employee Directory</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_employee_directory', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_employee_directory', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Maintain searchable employee directory
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Organizational Chart</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_org_chart', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_org_chart', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Display interactive organizational chart
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="recruitment" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <UserCheck className="h-5 w-5" />
                  Recruitment Management
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Job Posting Approval</Label>
                    <Select
                      value={getSetting('job_posting_approval', 'auto_approve')}
                      onValueChange={(value) => handleSettingChange('job_posting_approval', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="auto_approve">Auto Approve</SelectItem>
                        <SelectItem value="hr_approval">HR Approval Required</SelectItem>
                        <SelectItem value="manager_approval">Manager Approval Required</SelectItem>
                        <SelectItem value="multi_level">Multi-Level Approval</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Interview Scheduling</Label>
                    <Select
                      value={getSetting('interview_scheduling', 'manual')}
                      onValueChange={(value) => handleSettingChange('interview_scheduling', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manual Scheduling</SelectItem>
                        <SelectItem value="calendar_integration">Calendar Integration</SelectItem>
                        <SelectItem value="self_scheduling">Candidate Self-Scheduling</SelectItem>
                        <SelectItem value="automated">Automated Scheduling</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Background Check Requirement</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('require_background_check', true)}
                        onCheckedChange={(checked) => handleSettingChange('require_background_check', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Require background checks for all hires
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Reference Check Requirement</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('require_reference_check', true)}
                        onCheckedChange={(checked) => handleSettingChange('require_reference_check', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Require reference checks before hiring
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Candidate Portal</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_candidate_portal', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_candidate_portal', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Allow candidates to track application status
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Skills Assessment</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_skills_assessment', false)}
                        onCheckedChange={(checked) => handleSettingChange('enable_skills_assessment', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Include skills assessments in hiring process
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Interview Feedback Required</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('require_interview_feedback', true)}
                        onCheckedChange={(checked) => handleSettingChange('require_interview_feedback', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Require feedback from all interviewers
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Diversity Tracking</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_diversity_tracking', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_diversity_tracking', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Track diversity metrics in recruitment
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="performance" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Performance Management
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Review Cycle Frequency</Label>
                    <Select
                      value={getSetting('review_cycle_frequency', 'annual')}
                      onValueChange={(value) => handleSettingChange('review_cycle_frequency', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="semi_annual">Semi-Annual</SelectItem>
                        <SelectItem value="annual">Annual</SelectItem>
                        <SelectItem value="continuous">Continuous</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Goal Setting Framework</Label>
                    <Select
                      value={getSetting('goal_framework', 'okr')}
                      onValueChange={(value) => handleSettingChange('goal_framework', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="okr">OKRs (Objectives & Key Results)</SelectItem>
                        <SelectItem value="smart">SMART Goals</SelectItem>
                        <SelectItem value="kpi">KPI-Based</SelectItem>
                        <SelectItem value="custom">Custom Framework</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>360-Degree Feedback</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_360_feedback', false)}
                        onCheckedChange={(checked) => handleSettingChange('enable_360_feedback', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Include peer and subordinate feedback
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Self-Assessment</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_self_assessment', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_self_assessment', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Require employee self-assessments
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Performance Improvement Plans</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_pip', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_pip', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Create formal improvement plans
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Career Development Planning</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_career_planning', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_career_planning', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Include career development discussions
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Performance Analytics</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_performance_analytics', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_performance_analytics', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Generate performance insights and trends
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Calibration Sessions</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_calibration', false)}
                        onCheckedChange={(checked) => handleSettingChange('enable_calibration', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Standardize ratings across managers
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="policies" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Policies & Compliance
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Policy Acknowledgment Required</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('require_policy_acknowledgment', true)}
                        onCheckedChange={(checked) => handleSettingChange('require_policy_acknowledgment', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Require employees to acknowledge policies
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Training Completion Tracking</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_training_tracking', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_training_tracking', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Track mandatory training completion
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Compliance Reporting</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_compliance_reporting', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_compliance_reporting', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Generate compliance reports
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Incident Reporting</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_incident_reporting', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_incident_reporting', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Allow anonymous incident reporting
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Document Version Control</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_document_versioning', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_document_versioning', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Track policy document versions
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Access Control</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_policy_access_control', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_policy_access_control', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Control access to sensitive policies
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Code of Conduct Summary</Label>
                  <Textarea
                    placeholder="Brief summary of the organization's code of conduct..."
                    value={getSetting('code_of_conduct_summary', '')}
                    onChange={(e) => handleSettingChange('code_of_conduct_summary', e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="benefits" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Benefits & Compensation
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Health Insurance Provider</Label>
                    <Input
                      value={getSetting('health_insurance_provider', '')}
                      onChange={(e) => handleSettingChange('health_insurance_provider', e.target.value)}
                      placeholder="Enter provider name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Retirement Plan Type</Label>
                    <Select
                      value={getSetting('retirement_plan_type', '401k')}
                      onValueChange={(value) => handleSettingChange('retirement_plan_type', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="401k">401(k)</SelectItem>
                        <SelectItem value="pension">Pension</SelectItem>
                        <SelectItem value="ira">IRA</SelectItem>
                        <SelectItem value="none">None</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Company Match Percentage</Label>
                    <Input
                      type="number"
                      value={getSetting('company_match_percentage', 3)}
                      onChange={(e) => handleSettingChange('company_match_percentage', parseInt(e.target.value))}
                      min="0"
                      max="100"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Vacation Accrual Rate (Hours/Month)</Label>
                    <Input
                      type="number"
                      value={getSetting('vacation_accrual_rate', 8)}
                      onChange={(e) => handleSettingChange('vacation_accrual_rate', parseInt(e.target.value))}
                      min="0"
                      max="40"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Flexible Work Arrangements</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_flexible_work', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_flexible_work', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Allow remote work and flexible schedules
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Professional Development Budget</Label>
                    <Input
                      type="number"
                      value={getSetting('professional_development_budget', 2000)}
                      onChange={(e) => handleSettingChange('professional_development_budget', parseInt(e.target.value))}
                      min="0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Wellness Programs</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_wellness_programs', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_wellness_programs', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Offer employee wellness programs
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Employee Stock Options</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_stock_options', false)}
                        onCheckedChange={(checked) => handleSettingChange('enable_stock_options', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Provide employee stock option plans
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Commuter Benefits</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_commuter_benefits', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_commuter_benefits', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Offer transportation/parking benefits
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Tuition Reimbursement</Label>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={getSetting('enable_tuition_reimbursement', true)}
                        onCheckedChange={(checked) => handleSettingChange('enable_tuition_reimbursement', checked)}
                      />
                      <span className="text-sm text-muted-foreground">
                        Reimburse education expenses
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end pt-4 border-t">
            <Button 
              onClick={() => toast.success('HR settings saved')}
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