import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  FileText, 
  Shield, 
  AlertTriangle, 
  CheckCircle,
  Download,
  ExternalLink,
  Clock,
  Users
} from 'lucide-react';

interface ComplianceDocumentsProps {
  invitation: any;
  onboardingData: any;
  updateOnboardingData: (key: string, value: any) => void;
  nextStep: () => void;
  previousStep: () => void;
  user: any;
}

export const ComplianceDocuments: React.FC<ComplianceDocumentsProps> = ({
  invitation,
  onboardingData,
  updateOnboardingData,
  nextStep,
  previousStep,
  user
}) => {
  const [acknowledgedDocs, setAcknowledgedDocs] = useState<string[]>(
    onboardingData.acknowledgedDocs || []
  );

  const departmentSpecificDocs = {
    'Sales': [
      {
        id: 'sales_ethics',
        title: 'Sales Ethics & Compliance',
        description: 'Guidelines for ethical sales practices and customer interactions',
        required: true,
        type: 'policy'
      },
      {
        id: 'data_privacy_sales',
        title: 'Customer Data Privacy (Sales)',
        description: 'How to handle customer data responsibly in sales processes',
        required: true,
        type: 'training'
      }
    ],
    'Support': [
      {
        id: 'customer_service_standards',
        title: 'Customer Service Standards',
        description: 'Quality standards and best practices for customer support',
        required: true,
        type: 'policy'
      },
      {
        id: 'escalation_procedures',
        title: 'Issue Escalation Procedures',
        description: 'When and how to escalate customer issues',
        required: true,
        type: 'procedure'
      }
    ],
    'Finance': [
      {
        id: 'financial_controls',
        title: 'Financial Controls & SOX Compliance',
        description: 'Internal controls and Sarbanes-Oxley compliance requirements',
        required: true,
        type: 'compliance'
      },
      {
        id: 'expense_policy',
        title: 'Expense Reporting Policy',
        description: 'Guidelines for business expenses and reimbursements',
        required: true,
        type: 'policy'
      }
    ],
    'HR': [
      {
        id: 'employee_privacy',
        title: 'Employee Privacy & HR Data',
        description: 'Handling sensitive employee information and records',
        required: true,
        type: 'compliance'
      },
      {
        id: 'hiring_guidelines',
        title: 'Fair Hiring Practices',
        description: 'Anti-discrimination and equal opportunity guidelines',
        required: true,
        type: 'training'
      }
    ],
    'Legal': [
      {
        id: 'attorney_client_privilege',
        title: 'Attorney-Client Privilege',
        description: 'Understanding and maintaining attorney-client privilege',
        required: true,
        type: 'compliance'
      },
      {
        id: 'confidentiality_legal',
        title: 'Legal Confidentiality Standards',
        description: 'Strict confidentiality requirements for legal matters',
        required: true,
        type: 'policy'
      }
    ],
    'Executive': [
      {
        id: 'fiduciary_duties',
        title: 'Fiduciary Duties & Corporate Governance',
        description: 'Executive responsibilities and corporate governance principles',
        required: true,
        type: 'compliance'
      },
      {
        id: 'insider_trading',
        title: 'Insider Trading Policy',
        description: 'Securities regulations and insider trading prevention',
        required: true,
        type: 'compliance'
      }
    ]
  };

  const universalDocs = [
    {
      id: 'employee_handbook',
      title: 'Employee Handbook',
      description: 'Company policies, procedures, and general guidelines',
      required: true,
      type: 'handbook',
      estimatedTime: '30 minutes'
    },
    {
      id: 'code_of_conduct',
      title: 'Code of Conduct',
      description: 'Ethical standards and behavioral expectations',
      required: true,
      type: 'policy',
      estimatedTime: '15 minutes'
    },
    {
      id: 'data_protection',
      title: 'Data Protection & Privacy Policy',
      description: 'How we protect company and customer data',
      required: true,
      type: 'compliance',
      estimatedTime: '20 minutes'
    },
    {
      id: 'security_guidelines',
      title: 'Information Security Guidelines',
      description: 'Cybersecurity best practices and requirements',
      required: true,
      type: 'security',
      estimatedTime: '25 minutes'
    },
    {
      id: 'harassment_policy',
      title: 'Anti-Harassment & Discrimination Policy',
      description: 'Creating a respectful and inclusive workplace',
      required: true,
      type: 'policy',
      estimatedTime: '20 minutes'
    },
    {
      id: 'emergency_procedures',
      title: 'Emergency Procedures',
      description: 'Safety protocols and emergency response procedures',
      required: false,
      type: 'safety',
      estimatedTime: '10 minutes'
    }
  ];

  const deptDocs = departmentSpecificDocs[invitation.department as keyof typeof departmentSpecificDocs] || [];
  const allDocs = [...universalDocs, ...deptDocs];
  const requiredDocs = allDocs.filter(doc => doc.required);
  const allRequiredAcknowledged = requiredDocs.every(doc => acknowledgedDocs.includes(doc.id));

  const handleDocumentAcknowledge = (docId: string) => {
    const updated = acknowledgedDocs.includes(docId)
      ? acknowledgedDocs.filter(id => id !== docId)
      : [...acknowledgedDocs, docId];
    
    setAcknowledgedDocs(updated);
    updateOnboardingData('acknowledgedDocs', updated);
  };

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'policy': return FileText;
      case 'compliance': return Shield;
      case 'security': return Shield;
      case 'training': return Users;
      case 'handbook': return FileText;
      case 'procedure': return FileText;
      case 'safety': return AlertTriangle;
      default: return FileText;
    }
  };

  const getDocumentColor = (type: string) => {
    switch (type) {
      case 'policy': return 'text-blue-600';
      case 'compliance': return 'text-red-600';
      case 'security': return 'text-orange-600';
      case 'training': return 'text-green-600';
      case 'handbook': return 'text-purple-600';
      case 'procedure': return 'text-slate-600';
      case 'safety': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const handleContinue = () => {
    updateOnboardingData('complianceCompleted', {
      acknowledgedDocs,
      completedAt: new Date().toISOString(),
      allRequiredCompleted: allRequiredAcknowledged
    });
    nextStep();
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>Step 4 of 4</span>
            <span>Compliance & Documentation</span>
          </div>
          <div className="w-full bg-secondary h-2 rounded-full">
            <div className="bg-primary h-2 rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Compliance & Documentation</h1>
          <p className="text-muted-foreground">
            Review and acknowledge required policies and procedures
          </p>
        </div>

        {/* Progress Summary */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className={`h-5 w-5 ${allRequiredAcknowledged ? 'text-green-600' : 'text-muted-foreground'}`} />
                  <span className="font-medium">
                    {acknowledgedDocs.filter(id => requiredDocs.some(doc => doc.id === id)).length} of {requiredDocs.length} required documents
                  </span>
                </div>
                <Badge variant={allRequiredAcknowledged ? "default" : "secondary"}>
                  {allRequiredAcknowledged ? 'Complete' : 'In Progress'}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                {acknowledgedDocs.length} of {allDocs.length} total documents
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Universal Documents */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Company-Wide Policies
              </CardTitle>
              <CardDescription>
                Required for all employees
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {universalDocs.map((doc) => {
                    const IconComponent = getDocumentIcon(doc.type);
                    const isAcknowledged = acknowledgedDocs.includes(doc.id);
                    
                    return (
                      <div
                        key={doc.id}
                        className={`p-4 border rounded-lg transition-colors ${
                          isAcknowledged ? 'bg-green-50 border-green-200' : 'hover:bg-muted/50'
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          <Checkbox
                            checked={isAcknowledged}
                            onCheckedChange={() => handleDocumentAcknowledge(doc.id)}
                            className="mt-1"
                          />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <IconComponent className={`h-4 w-4 ${getDocumentColor(doc.type)}`} />
                              <h4 className="font-medium">{doc.title}</h4>
                              {doc.required && <Badge variant="destructive" className="text-xs">Required</Badge>}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{doc.description}</p>
                            {doc.estimatedTime && (
                              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                <span>{doc.estimatedTime}</span>
                              </div>
                            )}
                            <div className="flex items-center space-x-2 mt-2">
                              <Button variant="ghost" size="sm" className="h-8 px-2">
                                <Download className="h-3 w-3 mr-1" />
                                Download
                              </Button>
                              <Button variant="ghost" size="sm" className="h-8 px-2">
                                <ExternalLink className="h-3 w-3 mr-1" />
                                View Online
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Department-Specific Documents */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                {invitation.department} Department Policies
              </CardTitle>
              <CardDescription>
                Role-specific requirements and guidelines
              </CardDescription>
            </CardHeader>
            <CardContent>
              {deptDocs.length > 0 ? (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-4">
                    {deptDocs.map((doc) => {
                      const IconComponent = getDocumentIcon(doc.type);
                      const isAcknowledged = acknowledgedDocs.includes(doc.id);
                      
                      return (
                        <div
                          key={doc.id}
                          className={`p-4 border rounded-lg transition-colors ${
                            isAcknowledged ? 'bg-green-50 border-green-200' : 'hover:bg-muted/50'
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <Checkbox
                              checked={isAcknowledged}
                              onCheckedChange={() => handleDocumentAcknowledge(doc.id)}
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <IconComponent className={`h-4 w-4 ${getDocumentColor(doc.type)}`} />
                                <h4 className="font-medium">{doc.title}</h4>
                                {doc.required && <Badge variant="destructive" className="text-xs">Required</Badge>}
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">{doc.description}</p>
                              <div className="flex items-center space-x-2 mt-2">
                                <Button variant="ghost" size="sm" className="h-8 px-2">
                                  <Download className="h-3 w-3 mr-1" />
                                  Download
                                </Button>
                                <Button variant="ghost" size="sm" className="h-8 px-2">
                                  <ExternalLink className="h-3 w-3 mr-1" />
                                  View Online
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No department-specific documents required</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Warning for Required Documents */}
        {!allRequiredAcknowledged && (
          <Card className="mt-8 border-orange-200 bg-orange-50">
            <CardContent className="pt-6">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-orange-900">Required Documents Outstanding</h4>
                  <p className="text-sm text-orange-800">
                    You must acknowledge all required documents before completing onboarding.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button variant="outline" onClick={previousStep}>
            Previous
          </Button>
          <Button 
            onClick={handleContinue}
            disabled={!allRequiredAcknowledged}
          >
            Complete Onboarding
          </Button>
        </div>
      </div>
    </div>
  );
};