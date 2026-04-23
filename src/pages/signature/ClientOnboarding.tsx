import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Building, 
  Mail, 
  Phone, 
  MapPin,
  FileText,
  CheckCircle,
  ArrowRight,
  Upload,
  Settings,
  Shield,
  Globe,
  Clock,
  TrendingUp,
  Award,
  CreditCard,
  Zap,
  Lock,
  Star,
  HeadphonesIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

interface ClientData {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  industry: string;
  documentTypes: string[];
  signingVolume: string;
  requirements: string;
  securityRequirements: string[];
  integrationNeeds: string[];
  complianceStandards: string[];
  teamSize: string;
  monthlyDocuments: string;
  priorityFeatures: string[];
}

const ClientOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [user, setUser] = useState<any>(null);
  const totalSteps = 5;
  
  const [clientData, setClientData] = useState<ClientData>({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    industry: '',
    documentTypes: [],
    signingVolume: '',
    requirements: '',
    securityRequirements: [],
    integrationNeeds: [],
    complianceStandards: [],
    teamSize: '',
    monthlyDocuments: '',
    priorityFeatures: []
  });

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user?.email) {
        setClientData(prev => ({ ...prev, email: user.email }));
      }
    };
    getUser();
  }, []);

  const updateClientData = (field: keyof ClientData, value: any) => {
    setClientData(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayUpdate = (field: keyof ClientData, value: string, checked: boolean) => {
    setClientData(prev => {
      const currentArray = prev[field] as string[];
      if (checked) {
        return { ...prev, [field]: [...currentArray, value] };
      } else {
        return { ...prev, [field]: currentArray.filter(item => item !== value) };
      }
    });
  };

  const nextStep = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      // Save client onboarding data to client_onboarding table
      const { error } = await supabase
        .from('client_onboarding')
        .insert({
          user_id: user?.id,
          company_name: clientData.companyName,
          contact_name: clientData.contactName,
          email: clientData.email,
          phone: clientData.phone,
          address: clientData.address,
          industry: clientData.industry,
          document_types: clientData.documentTypes,
          signing_volume: clientData.signingVolume,
          requirements: clientData.requirements,
          security_requirements: clientData.securityRequirements,
          integration_needs: clientData.integrationNeeds,
          compliance_standards: clientData.complianceStandards,
          team_size: clientData.teamSize,
          monthly_documents: clientData.monthlyDocuments,
          priority_features: clientData.priorityFeatures,
          status: 'completed'
        });

      if (error) {
        console.error('Insert error:', error);
        // Fallback to updating profiles table
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            first_name: clientData.contactName,
            company_name: clientData.companyName
          })
          .eq('id', user?.id);
          
        if (profileError) {
          console.error('Profile update error:', profileError);
        }
      }

      toast.success('Client onboarding completed successfully!');
      // Stay on the success step instead of navigating away
      setStep(totalSteps);
    } catch (error) {
      console.error('Error completing onboarding:', error);
      toast.error('Failed to complete onboarding. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUploadDocuments = () => {
    navigate('/signature-dashboard?tab=documents');
  };

  const handleInviteTeam = () => {
    navigate('/signature-dashboard?tab=team');
  };

  const handleConfigureSettings = () => {
    navigate('/signature-dashboard?tab=settings');
  };

  const handleGetStarted = () => {
    navigate('/signature-dashboard');
  };

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'Real Estate', 'Legal', 'Education',
    'Manufacturing', 'Retail', 'Government', 'Non-profit', 'Construction', 'Other'
  ];

  const documentTypes = [
    'Contracts', 'NDAs', 'Employment Agreements', 'Sales Agreements',
    'Service Agreements', 'Purchase Orders', 'Invoices', 'Proposals',
    'Legal Documents', 'Compliance Forms', 'Other'
  ];

  const securityOptions = [
    'Two-Factor Authentication', 'SSL Encryption', 'Audit Trail',
    'Document Watermarking', 'IP Restrictions', 'Single Sign-On (SSO)',
    'LDAP Integration', 'Role-Based Access Control'
  ];

  const integrationOptions = [
    'Salesforce', 'HubSpot', 'Microsoft Office 365', 'Google Workspace',
    'Slack', 'Zapier', 'REST API', 'Webhook Integration',
    'SharePoint', 'Dropbox', 'Box', 'Other CRM'
  ];

  const complianceOptions = [
    'GDPR', 'HIPAA', 'SOX', 'PCI DSS', 'ISO 27001',
    'eIDAS', 'UETA', 'ESIGN Act', '21 CFR Part 11'
  ];

  const priorityFeatures = [
    'Bulk Sending', 'Template Management', 'Mobile Signing',
    'In-Person Signing', 'Document Analytics', 'White Labeling',
    'Advanced Routing', 'Conditional Logic', 'Payment Collection'
  ];

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Company Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Company Name *</Label>
                  <Input
                    id="companyName"
                    value={clientData.companyName}
                    onChange={(e) => updateClientData('companyName', e.target.value)}
                    placeholder="Enter company name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactName">Contact Name *</Label>
                  <Input
                    id="contactName"
                    value={clientData.contactName}
                    onChange={(e) => updateClientData('contactName', e.target.value)}
                    placeholder="Enter contact name"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={clientData.email}
                    onChange={(e) => updateClientData('email', e.target.value)}
                    placeholder="Enter email address"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={clientData.phone}
                    onChange={(e) => updateClientData('phone', e.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Business Address</Label>
                <Textarea
                  id="address"
                  value={clientData.address}
                  onChange={(e) => updateClientData('address', e.target.value)}
                  placeholder="Enter complete business address"
                />
              </div>

              <div>
                <Label htmlFor="industry">Industry *</Label>
                <Select onValueChange={(value) => updateClientData('industry', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map((industry) => (
                      <SelectItem key={industry} value={industry}>
                        {industry}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        );

      case 2:
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Document Requirements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-medium">Document Types You Handle *</Label>
                <p className="text-sm text-muted-foreground mb-3">Select all that apply</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {documentTypes.map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={type}
                        checked={clientData.documentTypes.includes(type)}
                        onCheckedChange={(checked) => 
                          handleArrayUpdate('documentTypes', type, checked as boolean)
                        }
                      />
                      <Label htmlFor={type} className="text-sm">{type}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="teamSize">Team Size</Label>
                  <Select onValueChange={(value) => updateClientData('teamSize', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select team size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-5">1-5 users</SelectItem>
                      <SelectItem value="6-20">6-20 users</SelectItem>
                      <SelectItem value="21-50">21-50 users</SelectItem>
                      <SelectItem value="51-100">51-100 users</SelectItem>
                      <SelectItem value="100+">100+ users</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="monthlyDocuments">Monthly Document Volume</Label>
                  <Select onValueChange={(value) => updateClientData('monthlyDocuments', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select volume" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-50">1-50 documents</SelectItem>
                      <SelectItem value="51-200">51-200 documents</SelectItem>
                      <SelectItem value="201-500">201-500 documents</SelectItem>
                      <SelectItem value="501-1000">501-1000 documents</SelectItem>
                      <SelectItem value="1000+">1000+ documents</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="requirements">Specific Requirements</Label>
                <Textarea
                  id="requirements"
                  value={clientData.requirements}
                  onChange={(e) => updateClientData('requirements', e.target.value)}
                  placeholder="Describe any specific requirements or use cases"
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        );

      case 3:
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security & Compliance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-medium">Security Requirements</Label>
                <p className="text-sm text-muted-foreground mb-3">Select security features you need</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {securityOptions.map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <Checkbox
                        id={`security-${option}`}
                        checked={clientData.securityRequirements.includes(option)}
                        onCheckedChange={(checked) => 
                          handleArrayUpdate('securityRequirements', option, checked as boolean)
                        }
                      />
                      <Label htmlFor={`security-${option}`} className="text-sm">{option}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium">Compliance Standards</Label>
                <p className="text-sm text-muted-foreground mb-3">Select applicable compliance requirements</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {complianceOptions.map((standard) => (
                    <div key={standard} className="flex items-center space-x-2">
                      <Checkbox
                        id={`compliance-${standard}`}
                        checked={clientData.complianceStandards.includes(standard)}
                        onCheckedChange={(checked) => 
                          handleArrayUpdate('complianceStandards', standard, checked as boolean)
                        }
                      />
                      <Label htmlFor={`compliance-${standard}`} className="text-sm">{standard}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 4:
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Integrations & Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-medium">Integration Needs</Label>
                <p className="text-sm text-muted-foreground mb-3">Select systems you want to integrate with</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {integrationOptions.map((integration) => (
                    <div key={integration} className="flex items-center space-x-2">
                      <Checkbox
                        id={`integration-${integration}`}
                        checked={clientData.integrationNeeds.includes(integration)}
                        onCheckedChange={(checked) => 
                          handleArrayUpdate('integrationNeeds', integration, checked as boolean)
                        }
                      />
                      <Label htmlFor={`integration-${integration}`} className="text-sm">{integration}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium">Priority Features</Label>
                <p className="text-sm text-muted-foreground mb-3">Select features most important to you</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {priorityFeatures.map((feature) => (
                    <div key={feature} className="flex items-center space-x-2">
                      <Checkbox
                        id={`feature-${feature}`}
                        checked={clientData.priorityFeatures.includes(feature)}
                        onCheckedChange={(checked) => 
                          handleArrayUpdate('priorityFeatures', feature, checked as boolean)
                        }
                      />
                      <Label htmlFor={`feature-${feature}`} className="text-sm">{feature}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 5:
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Setup Complete
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-10 w-10 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Ready to Get Started!</h3>
                <p className="text-muted-foreground mb-6">
                  Your account has been configured based on your requirements. 
                  You can now start sending documents for signature.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card 
                    className="border-2 border-primary/20 cursor-pointer hover:border-primary/40 transition-colors" 
                    onClick={handleUploadDocuments}
                  >
                    <CardContent className="p-4 text-center">
                      <Upload className="h-8 w-8 text-primary mx-auto mb-2" />
                      <h4 className="font-medium">Upload Documents</h4>
                      <p className="text-sm text-muted-foreground">Add your first document template</p>
                      <Button variant="outline" size="sm" className="mt-2">
                        Get Started
                      </Button>
                    </CardContent>
                  </Card>
                  <Card 
                    className="border-2 border-primary/20 cursor-pointer hover:border-primary/40 transition-colors" 
                    onClick={handleInviteTeam}
                  >
                    <CardContent className="p-4 text-center">
                      <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                      <h4 className="font-medium">Invite Team</h4>
                      <p className="text-sm text-muted-foreground">Add team members to collaborate</p>
                      <Button variant="outline" size="sm" className="mt-2">
                        Invite Now
                      </Button>
                    </CardContent>
                  </Card>
                  <Card 
                    className="border-2 border-primary/20 cursor-pointer hover:border-primary/40 transition-colors" 
                    onClick={handleConfigureSettings}
                  >
                    <CardContent className="p-4 text-center">
                      <Settings className="h-8 w-8 text-primary mx-auto mb-2" />
                      <h4 className="font-medium">Configure Settings</h4>
                      <p className="text-sm text-muted-foreground">Customize your signature workflow</p>
                      <Button variant="outline" size="sm" className="mt-2">
                        Configure
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                <div className="bg-primary/5 p-4 rounded-lg">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <HeadphonesIcon className="h-4 w-4" />
                    Need Help Getting Started?
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Our customer success team is here to help you set up your workflows and maximize your ROI.
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Schedule Onboarding Call
                    </Button>
                    <Button size="sm" onClick={handleGetStarted}>
                      Go to Dashboard
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  const isStepValid = () => {
    switch (step) {
      case 1:
        return clientData.companyName && clientData.contactName && clientData.email && clientData.industry;
      case 2:
        return clientData.documentTypes.length > 0;
      case 3:
        return true; // Optional fields
      case 4:
        return true; // Optional fields
      case 5:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Client Onboarding</h1>
                <p className="text-sm text-muted-foreground">Set up your signature solution</p>
              </div>
            </div>
            <Badge variant="outline">Step {step} of {totalSteps}</Badge>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <Progress value={(step / totalSteps) * 100} className="w-full" />
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {renderStep()}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={step === 1}
            >
              Previous
            </Button>
            
            {step < totalSteps ? (
              <Button
                onClick={nextStep}
                disabled={!isStepValid()}
                className="flex items-center gap-2"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-2"
              >
                {isSubmitting ? 'Completing...' : 'Complete Setup'}
                <CheckCircle className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientOnboarding;