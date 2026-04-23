import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, CheckCircle2, Calendar, Check, Building, FileSpreadsheet, Scale } from 'lucide-react';
import PaymentService from '@/components/services/payments/PaymentService';
import ServiceManagement from '@/components/services/ServiceManagement';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import NameCheckSection from './components/NameCheckSection';

const businessSetupPlans = [
  {
    id: 'basic-registration',
    name: 'Basic Registration',
    description: 'Essential business registration services',
    price: 50000,
    features: [
      'Business name reservation',
      'Business registration',
      'Tax identification number',
      'Basic compliance setup',
      'Digital certificate delivery',
      'Email support'
    ],
    registrationType: 'sole-proprietorship',
    recommended: false,
    processingTime: '5-7 business days'
  },
  {
    id: 'standard-registration',
    name: 'Standard Registration',
    description: 'Comprehensive business formation services',
    price: 150000,
    features: [
      'Business name reservation',
      'Limited liability company registration',
      'Tax identification number',
      'Corporate bank account assistance',
      'Company seal and stamps',
      'Business compliance setup',
      'Digital certificate delivery',
      'Email and phone support'
    ],
    registrationType: 'limited-liability',
    recommended: true,
    processingTime: '3-5 business days'
  },
  {
    id: 'premium-registration',
    name: 'Premium Registration',
    description: 'Advanced business establishment package',
    price: 300000,
    features: [
      'Business name reservation',
      'Limited liability company registration',
      'Tax identification number',
      'Corporate bank account setup',
      'Company seal and stamps',
      'Business compliance setup',
      'Physical certificate delivery',
      'Business license applications',
      'Regulatory permits assistance',
      'Dedicated business advisor',
      'Priority processing'
    ],
    registrationType: 'limited-liability',
    recommended: false,
    processingTime: '2-3 business days'
  }
];

const businessStructures = [
  {
    id: 'sole-proprietorship',
    name: 'Sole Proprietorship',
    description: 'Single owner business structure with simple setup',
    advantages: [
      'Simple and inexpensive to form',
      'Complete control over business decisions',
      'Minimal regulatory requirements',
      'All profits go directly to the owner'
    ],
    disadvantages: [
      'Unlimited personal liability',
      'Limited ability to raise capital',
      'Business ends with owner\'s retirement or death'
    ],
    suitableFor: 'Small, low-risk businesses and freelancers'
  },
  {
    id: 'limited-liability',
    name: 'Limited Liability Company (LLC)',
    description: 'Flexible structure combining corporate and partnership benefits',
    advantages: [
      'Limited personal liability protection',
      'Less paperwork and formalities than corporations',
      'Flexible management structure',
      'Pass-through taxation by default'
    ],
    disadvantages: [
      'Higher setup costs than sole proprietorship',
      'May have limited life in some states',
      'Potential self-employment taxes for all profits'
    ],
    suitableFor: 'Most small to medium-sized businesses and startups'
  },
  {
    id: 'corporation',
    name: 'Corporation',
    description: 'Separate legal entity with formal ownership structure',
    advantages: [
      'Strong liability protection',
      'Easier to raise capital through stock sales',
      'Perpetual existence independent of owners',
      'Potential tax advantages for larger businesses'
    ],
    disadvantages: [
      'Complex formation and maintenance',
      'Extensive record-keeping requirements',
      'Double taxation possible',
      'More regulatory scrutiny'
    ],
    suitableFor: 'Larger businesses and those planning significant growth'
  }
];

const defaultServiceData = {
  name: '',
  description: '',
  status: 'active' as const,
  subscriptionId: '',
  startDate: new Date().toISOString(),
  endDate: '',
  features: [] as string[],
  contactEmail: 'businesssetup@workcentral.com',
  billingInfo: {
    billingCycle: 'one-time',
    amount: 0,
    currency: 'NGN',
    nextBillingDate: null,
    paymentMethod: ''
  },
  invoices: [] as { id: string; date: string; amount: number; status: 'paid' | 'pending' | 'failed' }[],
  notifications: true,
  autoRenew: false,
  registrationType: '',
  registrationNumber: '',
  documentDelivery: 'Digital'
};

const BusinessSetupService: React.FC = () => {
  const [activeTab, setActiveTab] = useState('name-check');
  const [selectedPlan, setSelectedPlan] = useState<null | typeof businessSetupPlans[0]>(null);
  const [selectedStructure, setSelectedStructure] = useState<string | null>(null);
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false);
  const [validatedBusinessName, setValidatedBusinessName] = useState<string | null>(null);
  const [nameCheckPassed, setNameCheckPassed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const subscriptions = JSON.parse(localStorage.getItem('activeSubscriptions') || '[]');
    const existingSubscription = subscriptions.find((sub: any) => 
      sub.service.includes('Business Setup') && sub.status === 'active'
    );
    
    if (existingSubscription) {
      setHasActiveSubscription(true);
      setActiveTab('manage');
    }
  }, []);

  const handleSelectPlan = (plan: typeof businessSetupPlans[0]) => {
    setSelectedPlan(plan);
    setSelectedStructure(plan.registrationType);
    setActiveTab('payment');
  };

  const handleSelectStructure = (structureId: string) => {
    setSelectedStructure(structureId);
  };

  const handleNameValidationSuccess = (businessName: string) => {
    setValidatedBusinessName(businessName);
    setNameCheckPassed(true);
    toast.success(`"${businessName}" is available for registration!`);
    setActiveTab('plans');
  };

  const handlePaymentSuccess = (reference: string) => {
    toast.success(`Business setup registration initiated! Reference: ${reference}`);
    setHasActiveSubscription(true);
    setActiveTab('manage');
    
    const subscriptions = JSON.parse(localStorage.getItem('activeSubscriptions') || '[]');
    subscriptions.push({
      id: 'sub-bs-' + Math.floor(Math.random() * 10000),
      service: 'Business Setup - ' + selectedPlan?.name,
      status: 'active',
      startDate: new Date().toISOString(),
      reference: reference,
      businessName: validatedBusinessName
    });
    localStorage.setItem('activeSubscriptions', JSON.stringify(subscriptions));
  };

  const handleUpdateSettings = (settings: { notifications: boolean; autoRenew: boolean }) => {
    toast.success('Notification settings updated successfully');
    console.log('Updated settings:', settings);
  };

  const handleChangePlan = () => {
    setActiveTab('plans');
  };

  const handleCancelSubscription = () => {
    toast.success('Registration process cancelled');
    setHasActiveSubscription(false);
    setActiveTab('name-check');
    setNameCheckPassed(false);
    setValidatedBusinessName(null);
    
    const subscriptions = JSON.parse(localStorage.getItem('activeSubscriptions') || '[]');
    const filteredSubscriptions = subscriptions.filter((sub: any) => 
      !sub.service.includes('Business Setup')
    );
    localStorage.setItem('activeSubscriptions', JSON.stringify(filteredSubscriptions));
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-8">
        <Alert className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30">
          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <AlertDescription className="text-amber-800 dark:text-amber-200">
            <strong>Demo Mode:</strong> Subscription state is stored locally for preview purposes only and does not reflect real entitlements.
          </AlertDescription>
        </Alert>
        <div>
          <h1 className="text-3xl font-bold">Business Setup Services</h1>
          <p className="text-muted-foreground mt-2">
            Register your business quickly and efficiently with our comprehensive business formation services
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="w-full max-w-md mx-auto grid grid-cols-4">
            <TabsTrigger value="name-check">Name Check</TabsTrigger>
            <TabsTrigger value="plans" disabled={!nameCheckPassed}>
              Plans
            </TabsTrigger>
            <TabsTrigger value="payment" disabled={!selectedPlan}>
              Payment
            </TabsTrigger>
            <TabsTrigger value="manage" disabled={!hasActiveSubscription}>
              Manage
            </TabsTrigger>
          </TabsList>

          <TabsContent value="name-check" className="space-y-6">
            <NameCheckSection onValidationSuccess={handleNameValidationSuccess} />
          </TabsContent>

          <TabsContent value="plans" className="space-y-10">
            {validatedBusinessName && (
              <div className="bg-green-50 border border-green-200 p-4 rounded-md flex items-center justify-between">
                <div className="flex items-center">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mr-2" />
                  <span>
                    <span className="font-medium">"{validatedBusinessName}"</span> is available for registration
                  </span>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => setActiveTab('name-check')}
                  size="sm"
                >
                  Change Name
                </Button>
              </div>
            )}
            
            <div>
              <h2 className="text-2xl font-bold mb-4">Business Registration Plans</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {businessSetupPlans.map((plan) => (
                  <Card key={plan.id} className={plan.recommended ? 'border-primary' : ''}>
                    {plan.recommended && (
                      <div className="bg-primary text-primary-foreground text-center py-1 text-sm font-medium">
                        Recommended
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle>{plan.name}</CardTitle>
                      <CardDescription>{plan.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <span className="text-3xl font-bold">₦{plan.price.toLocaleString()}</span>
                        <span className="text-muted-foreground"> (one-time)</span>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            Processing time: {plan.processingTime}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground capitalize">
                            {plan.registrationType.replace('-', ' ')}
                          </span>
                        </div>
                      </div>
                      
                      <ul className="space-y-2">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start">
                            <Check className="h-5 w-5 text-primary mr-2 shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        className="w-full" 
                        onClick={() => handleSelectPlan(plan)}
                        variant={plan.recommended ? 'default' : 'outline'}
                      >
                        Select Plan
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold mb-6">Choose the Right Business Structure</h2>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {businessStructures.map((structure) => (
                  <div key={structure.id}
                    className={`border rounded-lg p-6 ${selectedStructure === structure.id ? 'border-primary bg-primary/5' : 'border-border'} hover:border-primary cursor-pointer transition-all`}
                    onClick={() => handleSelectStructure(structure.id)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-xl font-medium">{structure.name}</h3>
                      {selectedStructure === structure.id && (
                        <CheckCircle2 className="h-5 w-5 text-primary" />
                      )}
                    </div>
                    <p className="text-muted-foreground mb-4">{structure.description}</p>
                    
                    <div className="mb-4">
                      <h4 className="font-medium mb-2">Advantages</h4>
                      <ul className="space-y-1 text-sm">
                        {structure.advantages.map((advantage, idx) => (
                          <li key={idx} className="flex items-start">
                            <Check className="h-4 w-4 text-green-500 mr-2 shrink-0" />
                            <span>{advantage}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="mb-4">
                      <h4 className="font-medium mb-2">Disadvantages</h4>
                      <ul className="space-y-1 text-sm">
                        {structure.disadvantages.map((disadvantage, idx) => (
                          <li key={idx} className="flex items-start">
                            <span className="text-red-500 mr-2 font-bold">•</span>
                            <span>{disadvantage}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-1">Best For</h4>
                      <p className="text-sm">{structure.suitableFor}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-8">
              <h2 className="text-2xl font-bold mb-4">Our Business Setup Process</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="flex flex-col items-center text-center">
                  <div className="rounded-full bg-primary/10 p-4 mb-4">
                    <FileText className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">Documentation</h3>
                  <p className="text-muted-foreground">
                    We handle all the necessary paperwork and document filing for your business registration.
                  </p>
                </div>
                
                <div className="flex flex-col items-center text-center">
                  <div className="rounded-full bg-primary/10 p-4 mb-4">
                    <FileSpreadsheet className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">Tax Registration</h3>
                  <p className="text-muted-foreground">
                    Complete tax identification registration and compliance setup for your business.
                  </p>
                </div>
                
                <div className="flex flex-col items-center text-center">
                  <div className="rounded-full bg-primary/10 p-4 mb-4">
                    <Scale className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">Legal Compliance</h3>
                  <p className="text-muted-foreground">
                    Ensure your business meets all regulatory requirements and stays compliant.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="payment">
            {selectedPlan && validatedBusinessName && (
              <div className="max-w-md mx-auto">
                <h2 className="text-2xl font-bold mb-6 text-center">Register {selectedPlan.name} Plan</h2>
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span>Business Name:</span>
                      <span className="font-medium">{validatedBusinessName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Registration Type:</span>
                      <span className="font-medium capitalize">{selectedPlan.registrationType.replace('-', ' ')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Processing Time:</span>
                      <span className="font-medium">{selectedPlan.processingTime}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg">
                      <span>Total:</span>
                      <span className="font-bold">₦{selectedPlan.price.toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>
                
                <PaymentService
                  serviceName={`Business Setup - ${selectedPlan.name}`}
                  serviceDescription={`Registration for ${validatedBusinessName}`}
                  amount={selectedPlan.price}
                  currency="NGN"
                  onSuccess={handlePaymentSuccess}
                />
              </div>
            )}
          </TabsContent>

          <TabsContent value="manage">
            {hasActiveSubscription && (
              <ServiceManagement
                service={{
                  ...defaultServiceData,
                  name: validatedBusinessName ? 
                    `Standard Registration - ${validatedBusinessName}` : 
                    defaultServiceData.name
                }}
                onUpdateSettings={handleUpdateSettings}
                onChangePlan={handleChangePlan}
                onCancelSubscription={handleCancelSubscription}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default BusinessSetupService;
