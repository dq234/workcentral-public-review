import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  FileText, 
  Star, 
  Plus, 
  Building2, 
  Stethoscope, 
  GraduationCap, 
  ShoppingCart,
  Factory,
  Briefcase,
  Laptop,
  TrendingUp,
  Shield,
  Heart
} from 'lucide-react';
import { useUnifiedSettings, SettingsCategory } from '@/hooks/settings/useUnifiedSettings';
import { toast } from 'sonner';

interface IndustryTemplate {
  id: string;
  name: string;
  description: string;
  industry: string;
  icon: React.ComponentType<any>;
  categories: SettingsCategory[];
  settings: Record<string, any>;
  popularity: number;
  isRecommended?: boolean;
}

interface SettingsTemplateManagerProps {
  workspaceId?: string;
  onTemplateApplied?: () => void;
}

export const SettingsTemplateManager: React.FC<SettingsTemplateManagerProps> = ({
  workspaceId,
  onTemplateApplied
}) => {
  const [selectedCategory, setSelectedCategory] = useState<SettingsCategory>('workspace');
  const [selectedTemplate, setSelectedTemplate] = useState<IndustryTemplate | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  
  const { templates, applyTemplate, bulkUpdate } = useUnifiedSettings(selectedCategory, workspaceId);

  // Industry-specific templates
  const industryTemplates: IndustryTemplate[] = [
    {
      id: 'healthcare-clinic',
      name: 'Healthcare Clinic',
      description: 'Comprehensive settings for medical practices, clinics, and healthcare facilities',
      industry: 'Healthcare',
      icon: Stethoscope,
      categories: ['workspace', 'hr', 'crm', 'support', 'security', 'legal'],
      popularity: 95,
      isRecommended: true,
      settings: {
        // Workspace settings
        'workspace_name': 'Medical Clinic',
        'timezone': 'America/New_York',
        'working_hours_start': '08:00',
        'working_hours_end': '18:00',
        'business_type': 'healthcare',
        
        // HR settings
        'employee_background_checks': true,
        'medical_license_tracking': true,
        'hipaa_training_required': true,
        'shift_scheduling_enabled': true,
        
        // CRM settings
        'patient_portal_enabled': true,
        'appointment_reminders': true,
        'insurance_verification': true,
        'treatment_history_tracking': true,
        
        // Support settings
        'emergency_contact_system': true,
        'patient_feedback_collection': true,
        'medical_inquiry_routing': true,
        
        // Security settings
        'hipaa_compliance_mode': true,
        'data_encryption_level': 'maximum',
        'audit_logging_enabled': true,
        'access_control_strict': true,
        
        // Legal settings
        'patient_consent_management': true,
        'medical_record_retention': '7_years',
        'privacy_policy_healthcare': true,
        'malpractice_insurance_tracking': true
      }
    },
    {
      id: 'tech-startup',
      name: 'Tech Startup',
      description: 'Agile settings for technology startups and software companies',
      industry: 'Technology',
      icon: Laptop,
      categories: ['workspace', 'hr', 'crm', 'finance', 'marketing', 'integrations'],
      popularity: 92,
      isRecommended: true,
      settings: {
        // Workspace settings
        'workspace_name': 'Tech Startup',
        'timezone': 'America/Los_Angeles',
        'working_hours_flexible': true,
        'remote_work_enabled': true,
        'business_type': 'technology',
        
        // HR settings
        'equity_management': true,
        'performance_reviews_quarterly': true,
        'learning_budget_enabled': true,
        'flexible_pto_policy': true,
        
        // CRM settings
        'lead_scoring_ai': true,
        'product_trial_tracking': true,
        'developer_api_access': true,
        'customer_health_scoring': true,
        
        // Finance settings
        'burn_rate_tracking': true,
        'runway_monitoring': true,
        'investor_reporting': true,
        'subscription_revenue_tracking': true,
        
        // Marketing settings
        'growth_hacking_tools': true,
        'a_b_testing_enabled': true,
        'viral_coefficients_tracking': true,
        'product_analytics': true,
        
        // Integrations settings
        'slack_integration': true,
        'github_integration': true,
        'analytics_tools': ['google_analytics', 'mixpanel', 'amplitude'],
        'development_tools': ['jira', 'trello', 'asana']
      }
    },
    {
      id: 'educational-institution',
      name: 'Educational Institution',
      description: 'Academic settings for schools, colleges, and training centers',
      industry: 'Education',
      icon: GraduationCap,
      categories: ['workspace', 'hr', 'support', 'legal', 'security'],
      popularity: 88,
      settings: {
        // Workspace settings
        'workspace_name': 'Educational Institution',
        'academic_calendar_enabled': true,
        'semester_system': 'traditional',
        'student_enrollment_tracking': true,
        
        // HR settings
        'faculty_credential_tracking': true,
        'tenure_process_management': true,
        'academic_freedom_policies': true,
        'sabbatical_leave_tracking': true,
        
        // Support settings
        'student_support_services': true,
        'academic_advising_system': true,
        'disability_services': true,
        'mental_health_resources': true,
        
        // Legal settings
        'ferpa_compliance': true,
        'title_ix_policies': true,
        'academic_integrity_policies': true,
        'student_code_of_conduct': true,
        
        // Security settings
        'campus_security_integration': true,
        'student_data_protection': 'maximum',
        'research_data_security': true,
        'it_acceptable_use_policy': true
      }
    },
    {
      id: 'retail-business',
      name: 'Retail Business',
      description: 'Customer-focused settings for retail stores and e-commerce',
      industry: 'Retail',
      icon: ShoppingCart,
      categories: ['workspace', 'crm', 'support', 'finance', 'marketing'],
      popularity: 85,
      settings: {
        // Workspace settings
        'workspace_name': 'Retail Store',
        'store_hours_tracking': true,
        'inventory_management': true,
        'seasonal_operations': true,
        
        // CRM settings
        'customer_loyalty_program': true,
        'purchase_history_tracking': true,
        'personalized_recommendations': true,
        'customer_segmentation': true,
        
        // Support settings
        'return_policy_management': true,
        'product_support_system': true,
        'customer_satisfaction_surveys': true,
        'live_chat_support': true,
        
        // Finance settings
        'pos_integration': true,
        'inventory_valuation': 'fifo',
        'sales_tax_automation': true,
        'discount_tracking': true,
        
        // Marketing settings
        'email_marketing_campaigns': true,
        'social_media_integration': true,
        'promotional_calendar': true,
        'customer_acquisition_tracking': true
      }
    },
    {
      id: 'manufacturing-company',
      name: 'Manufacturing Company',
      description: 'Industrial settings for manufacturing and production facilities',
      industry: 'Manufacturing',
      icon: Factory,
      categories: ['workspace', 'hr', 'finance', 'legal', 'security'],
      popularity: 82,
      settings: {
        // Workspace settings
        'workspace_name': 'Manufacturing Facility',
        'shift_operations': 'three_shift',
        'production_scheduling': true,
        'quality_control_tracking': true,
        
        // HR settings
        'safety_training_mandatory': true,
        'union_relations_management': true,
        'hazard_pay_tracking': true,
        'equipment_certification_required': true,
        
        // Finance settings
        'cost_accounting_enabled': true,
        'material_cost_tracking': true,
        'overhead_allocation': true,
        'depreciation_tracking': true,
        
        // Legal settings
        'osha_compliance_tracking': true,
        'environmental_regulations': true,
        'product_liability_insurance': true,
        'safety_incident_reporting': true,
        
        // Security settings
        'facility_access_control': true,
        'equipment_security': true,
        'trade_secret_protection': true,
        'industrial_espionage_prevention': true
      }
    },
    {
      id: 'consulting-firm',
      name: 'Consulting Firm',
      description: 'Professional services settings for consulting and advisory firms',
      industry: 'Professional Services',
      icon: Briefcase,
      categories: ['workspace', 'hr', 'crm', 'finance', 'legal'],
      popularity: 90,
      settings: {
        // Workspace settings
        'workspace_name': 'Consulting Firm',
        'project_based_structure': true,
        'client_site_work': true,
        'billable_hours_tracking': true,
        
        // HR settings
        'consultant_utilization_tracking': true,
        'professional_development_budget': true,
        'client_feedback_integration': true,
        'travel_expense_management': true,
        
        // CRM settings
        'client_relationship_management': true,
        'proposal_tracking': true,
        'engagement_lifecycle': true,
        'referral_tracking': true,
        
        // Finance settings
        'time_and_materials_billing': true,
        'retainer_management': true,
        'project_profitability': true,
        'consultant_commission_tracking': true,
        
        // Legal settings
        'non_disclosure_agreements': true,
        'intellectual_property_protection': true,
        'professional_liability_insurance': true,
        'conflict_of_interest_management': true
      }
    },
    {
      id: 'financial-services',
      name: 'Financial Services',
      description: 'Regulated settings for banks, insurance, and financial institutions',
      industry: 'Financial Services',
      icon: TrendingUp,
      categories: ['workspace', 'hr', 'crm', 'finance', 'legal', 'security'],
      popularity: 87,
      settings: {
        // Workspace settings
        'workspace_name': 'Financial Institution',
        'regulatory_reporting': true,
        'compliance_monitoring': true,
        'risk_management_framework': true,
        
        // HR settings
        'background_checks_extensive': true,
        'regulatory_training_mandatory': true,
        'insider_trading_prevention': true,
        'financial_crime_awareness': true,
        
        // CRM settings
        'kyc_aml_compliance': true,
        'customer_risk_profiling': true,
        'wealth_management_tools': true,
        'regulatory_reporting_crm': true,
        
        // Finance settings
        'basel_compliance': true,
        'stress_testing': true,
        'capital_adequacy_monitoring': true,
        'liquidity_risk_management': true,
        
        // Legal settings
        'financial_regulations_compliance': true,
        'consumer_protection_laws': true,
        'privacy_regulations_financial': true,
        'fiduciary_duty_tracking': true,
        
        // Security settings
        'financial_data_encryption': 'bank_grade',
        'transaction_monitoring': true,
        'fraud_detection_ai': true,
        'cyber_security_framework': 'nist'
      }
    },
    {
      id: 'non-profit-organization',
      name: 'Non-Profit Organization',
      description: 'Mission-driven settings for non-profits and charitable organizations',
      industry: 'Non-Profit',
      icon: Heart,
      categories: ['workspace', 'hr', 'crm', 'finance', 'legal'],
      popularity: 79,
      settings: {
        // Workspace settings
        'workspace_name': 'Non-Profit Organization',
        'mission_impact_tracking': true,
        'volunteer_management': true,
        'donor_stewardship': true,
        
        // HR settings
        'volunteer_background_checks': true,
        'mission_driven_performance': true,
        'grant_funded_positions': true,
        'board_governance_tracking': true,
        
        // CRM settings
        'donor_relationship_management': true,
        'grant_application_tracking': true,
        'volunteer_engagement': true,
        'beneficiary_impact_measurement': true,
        
        // Finance settings
        'fund_accounting': true,
        'grant_compliance_tracking': true,
        'donor_reporting': true,
        'overhead_ratio_monitoring': true,
        
        // Legal settings
        'tax_exempt_status_maintenance': true,
        'charitable_solicitation_compliance': true,
        'board_fiduciary_responsibilities': true,
        'conflict_of_interest_policies': true
      }
    }
  ];

  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    industry: '',
    category: 'workspace' as SettingsCategory,
    settings: '{}'
  });

  const getIndustryIcon = (industry: string) => {
    const iconMap: Record<string, React.ComponentType<any>> = {
      'Healthcare': Stethoscope,
      'Technology': Laptop,
      'Education': GraduationCap,
      'Retail': ShoppingCart,
      'Manufacturing': Factory,
      'Professional Services': Briefcase,
      'Financial Services': TrendingUp,
      'Non-Profit': Heart
    };
    return iconMap[industry] || Building2;
  };

  const handleApplyTemplate = async (template: IndustryTemplate) => {
    setIsApplying(true);
    try {
      // Apply settings for each category
      for (const category of template.categories) {
        const categorySettings = Object.fromEntries(
          Object.entries(template.settings).filter(([key]) => 
            key.startsWith(category) || key.includes(category)
          )
        );
        
        if (Object.keys(categorySettings).length > 0) {
          await new Promise(resolve => {
            bulkUpdate({ updates: categorySettings, scope: workspaceId ? 'workspace' : 'user' });
            setTimeout(resolve, 100); // Brief delay between category updates
          });
        }
      }
      
      toast.success(`Applied ${template.name} template successfully`);
      onTemplateApplied?.();
    } catch (error) {
      console.error('Failed to apply template:', error);
      toast.error('Failed to apply template');
    } finally {
      setIsApplying(false);
      setSelectedTemplate(null);
    }
  };

  const handleCreateTemplate = () => {
    try {
      const settings = JSON.parse(newTemplate.settings);
      // Here you would typically save to the database
      toast.success('Template created successfully');
      setShowCreateDialog(false);
      setNewTemplate({ name: '', description: '', industry: '', category: 'workspace', settings: '{}' });
    } catch (error) {
      toast.error('Invalid JSON in settings');
    }
  };

  const filteredTemplates = industryTemplates.filter(template =>
    template.categories.includes(selectedCategory)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Settings Templates</h2>
          <p className="text-muted-foreground">
            Quick setup with industry-specific configurations
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Custom Template</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="template-name">Template Name</Label>
                  <Input
                    id="template-name"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="My Custom Template"
                  />
                </div>
                <div>
                  <Label htmlFor="template-industry">Industry</Label>
                  <Input
                    id="template-industry"
                    value={newTemplate.industry}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, industry: e.target.value }))}
                    placeholder="Technology"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="template-description">Description</Label>
                <Textarea
                  id="template-description"
                  value={newTemplate.description}
                  onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your template..."
                />
              </div>
              <div>
                <Label htmlFor="template-category">Primary Category</Label>
                <Select value={newTemplate.category} onValueChange={(value: SettingsCategory) => setNewTemplate(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="workspace">Workspace</SelectItem>
                    <SelectItem value="personal">Personal</SelectItem>
                    <SelectItem value="hr">HR</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="crm">CRM</SelectItem>
                    <SelectItem value="support">Support</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="template-settings">Settings JSON</Label>
                <Textarea
                  id="template-settings"
                  value={newTemplate.settings}
                  onChange={(e) => setNewTemplate(prev => ({ ...prev, settings: e.target.value }))}
                  placeholder='{"setting_key": "value"}'
                  className="font-mono text-sm"
                  rows={8}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreateTemplate}>Create Template</Button>
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Category Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-4">
            <Label>Filter by Category:</Label>
            <Select value={selectedCategory} onValueChange={(value: SettingsCategory) => setSelectedCategory(value)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="workspace">Workspace</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
                <SelectItem value="hr">HR</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
                <SelectItem value="crm">CRM</SelectItem>
                <SelectItem value="support">Support</SelectItem>
                <SelectItem value="marketing">Marketing</SelectItem>
                <SelectItem value="legal">Legal</SelectItem>
                <SelectItem value="security">Security</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => {
          const IconComponent = template.icon;
          return (
            <Card key={template.id} className="relative group hover:shadow-lg transition-shadow">
              {template.isRecommended && (
                <div className="absolute -top-2 -right-2">
                  <Badge className="bg-yellow-500 text-yellow-50 px-2 py-1">
                    <Star className="h-3 w-3 mr-1" />
                    Recommended
                  </Badge>
                </div>
              )}
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <IconComponent className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{template.industry}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {template.description}
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Popularity</span>
                    <span className="font-medium">{template.popularity}%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${template.popularity}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-sm font-medium">Categories:</span>
                  <div className="flex flex-wrap gap-1">
                    {template.categories.map((category) => (
                      <Badge key={category} variant="outline" className="text-xs">
                        {category}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-sm font-medium">Settings Included:</span>
                  <p className="text-xs text-muted-foreground">
                    {Object.keys(template.settings).length} configuration options
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => setSelectedTemplate(template)}
                    disabled={isApplying}
                  >
                    <FileText className="h-4 w-4 mr-1" />
                    Preview
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleApplyTemplate(template)}
                    disabled={isApplying}
                  >
                    Apply
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Template Preview Dialog */}
      {selectedTemplate && (
        <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
          <DialogContent className="max-w-4xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <selectedTemplate.icon className="h-5 w-5" />
                {selectedTemplate.name} Template
              </DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh] pr-4">
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-sm text-muted-foreground">{selectedTemplate.description}</p>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Configuration Settings</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(selectedTemplate.settings).map(([key, value]) => (
                      <div key={key} className="p-3 rounded-lg border bg-card">
                        <div className="font-mono text-sm font-medium text-primary">
                          {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {typeof value === 'boolean' ? (value ? 'Enabled' : 'Disabled') : 
                           Array.isArray(value) ? `[${value.join(', ')}]` : 
                           String(value)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  <Button 
                    onClick={() => handleApplyTemplate(selectedTemplate)}
                    disabled={isApplying}
                    className="flex-1"
                  >
                    {isApplying ? 'Applying...' : 'Apply Template'}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedTemplate(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};