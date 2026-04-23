
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Building, Briefcase, Wallet, Users, GraduationCap, Laptop, Clock, ShieldCheck, BadgePercent } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

interface BundleSummaryProps {
  businessName: string | null;
  officeSelection: any;
  digitalTools: string[];
  additionalServices: {
    recruitment: string | boolean;
    training: string | boolean;
  };
  totalAmount: number;
  savings: number;
  bundleDiscount: number;
  onCheckout: () => void;
}

export const BundleSummary: React.FC<BundleSummaryProps> = ({
  businessName,
  officeSelection,
  digitalTools,
  additionalServices,
  totalAmount,
  savings,
  bundleDiscount,
  onCheckout
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const digitalToolsMap: Record<string, string> = {
    crm: 'Customer Relationship Management',
    project_management: 'Project Management',
    email_marketing: 'Email Marketing',
    accounting: 'Accounting & Invoicing',
    analytics: 'Business Analytics',
    document_management: 'Document Management',
    customer_support: 'Customer Support',
    database: 'Custom Database'
  };
  
  const recruitmentPlans: Record<string, string> = {
    basic: 'Basic Recruitment',
    standard: 'Standard Recruitment',
    executive: 'Executive Search'
  };
  
  const trainingPlans: Record<string, string> = {
    basic: 'Basic Training Package',
    professional: 'Professional Development',
    executive: 'Executive Development'
  };
  
  const handleLogin = () => {
    navigate('/auth');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Review Your Business Bundle</CardTitle>
          <CardDescription>
            Review your selections and checkout to complete your order
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Business Registration */}
          {businessName && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-medium">Business Registration</h3>
              </div>
              <div className="pl-7 space-y-2">
                <div className="flex justify-between">
                  <span>Company Name:</span>
                  <span className="font-medium">{businessName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Registration Type:</span>
                  <span>Limited Liability Company</span>
                </div>
                <div className="flex justify-between">
                  <span>Standard Registration Package:</span>
                  <span>₦150,000</span>
                </div>
              </div>
            </div>
          )}
          
          {/* Office Selection */}
          {officeSelection && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {officeSelection.type === 'virtual' ? (
                    <Building className="h-5 w-5 text-primary" />
                  ) : (
                    <Building className="h-5 w-5 text-primary" />
                  )}
                  <h3 className="text-lg font-medium">
                    {officeSelection.type === 'virtual' ? 'Virtual Office' : 'Physical Office'}
                  </h3>
                </div>
                <div className="pl-7 space-y-2">
                  <div className="flex justify-between">
                    <span>Plan:</span>
                    <span className="font-medium">{officeSelection.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Location:</span>
                    <span>{officeSelection.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Price:</span>
                    <span>₦{officeSelection.price.toLocaleString()} ({officeSelection.duration})</span>
                  </div>
                </div>
              </div>
            </>
          )}
          
          {/* Digital Tools */}
          {digitalTools.length > 0 && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Laptop className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-medium">Digital Workspace Tools</h3>
                </div>
                <div className="pl-7 space-y-2">
                  {digitalTools.map((toolId) => (
                    <div key={toolId} className="flex justify-between">
                      <span>{digitalToolsMap[toolId] || toolId}</span>
                      <span>₦15,000/month</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-medium">
                    <span>Subtotal:</span>
                    <span>₦{(digitalTools.length * 15000).toLocaleString()}/month</span>
                  </div>
                </div>
              </div>
            </>
          )}
          
          {/* Recruitment Services */}
          {additionalServices.recruitment && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-medium">Recruitment Services</h3>
                </div>
                <div className="pl-7 space-y-2">
                  <div className="flex justify-between">
                    <span>Plan:</span>
                    <span className="font-medium">
                      {typeof additionalServices.recruitment === 'string' 
                        ? recruitmentPlans[additionalServices.recruitment] 
                        : 'Standard Recruitment'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Price:</span>
                    <span>
                      {typeof additionalServices.recruitment === 'string' && additionalServices.recruitment === 'basic'
                        ? '₦50,000 per position'
                        : typeof additionalServices.recruitment === 'string' && additionalServices.recruitment === 'executive'
                        ? '₦200,000 per position'
                        : '₦100,000 per position'}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
          
          {/* Training Services */}
          {additionalServices.training && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-medium">Training & Development</h3>
                </div>
                <div className="pl-7 space-y-2">
                  <div className="flex justify-between">
                    <span>Plan:</span>
                    <span className="font-medium">
                      {typeof additionalServices.training === 'string' 
                        ? trainingPlans[additionalServices.training] 
                        : 'Basic Training Package'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Price:</span>
                    <span>
                      {typeof additionalServices.training === 'string' && additionalServices.training === 'professional'
                        ? '₦150,000 per month'
                        : typeof additionalServices.training === 'string' && additionalServices.training === 'executive'
                        ? '₦250,000 per month'
                        : '₦75,000 per month'}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
          
          <Separator />
          
          {/* Bundle Discount */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <BadgePercent className="h-5 w-5 text-green-500" />
              <h3 className="text-lg font-medium text-green-700">Bundle Discount</h3>
            </div>
            <div className="pl-7 space-y-2">
              <div className="flex justify-between">
                <span>Discount Rate:</span>
                <span className="font-medium text-green-600">{Math.round(bundleDiscount * 100)}%</span>
              </div>
              <div className="flex justify-between">
                <span>You Save:</span>
                <span className="font-medium text-green-600">₦{Math.round(savings).toLocaleString()}</span>
              </div>
            </div>
          </div>
          
          <Separator />
          
          {/* Order Summary */}
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <div className="flex justify-between text-lg">
              <span>Total Amount:</span>
              <span className="font-bold">₦{Math.round(totalAmount).toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Order processing time: 5-7 business days</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="h-4 w-4" />
              <span>Secure payment processing</span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex-col space-y-4">
          {user ? (
            <Button 
              className="w-full" 
              size="lg"
              onClick={onCheckout}
            >
              <Wallet className="h-5 w-5 mr-2" />
              Complete Your Order
            </Button>
          ) : (
            <>
              <Button 
                className="w-full" 
                size="lg"
                onClick={handleLogin}
              >
                Sign In to Continue
              </Button>
              <p className="text-sm text-muted-foreground text-center">
                You need to be signed in to complete your order
              </p>
            </>
          )}
        </CardFooter>
      </Card>
    </div>
  );
};
