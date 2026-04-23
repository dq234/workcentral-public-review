
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { FileText, Building, CheckSquare, ArrowRight } from 'lucide-react';

const BusinessSetup: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const setupIdFromUrl = searchParams.get('id');
  const initialStep = searchParams.get('step') || 'business-type';
  
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [setupId, setSetupId] = useState<string | null>(setupIdFromUrl);
  const [formData, setFormData] = useState({
    businessName: "",
    industry: "",
    structure: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load existing setup data if ID is provided
  useEffect(() => {
    const loadExistingSetup = async () => {
      if (!setupIdFromUrl || !user) return;
      
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('business_setups')
          .select('*')
          .eq('id', setupIdFromUrl)
          .single();
        
        if (error) throw error;
        
        if (data) {
          setFormData({
            businessName: data.business_name,
            industry: data.industry,
            structure: data.structure,
            description: data.description || "",
          });
          setCurrentStep(data.current_step || 'business-type');
        }
      } catch (error) {
        console.error('Error loading existing setup:', error);
        toast.error('Failed to load existing setup');
      } finally {
        setLoading(false);
      }
    };
    
    loadExistingSetup();
  }, [setupIdFromUrl, user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveProgress = async () => {
    if (!user) {
      toast.error('Please log in to save your progress');
      return;
    }
    
    try {
      setSaving(true);
      
      const setupData = {
        business_name: formData.businessName,
        industry: formData.industry,
        structure: formData.structure,
        description: formData.description,
        current_step: currentStep,
        user_id: user.id,
        status: 'in_progress' as const  // Explicitly typed as const to match the enum
      };
      
      if (setupId) {
        // Update existing record
        const { error } = await supabase
          .from('business_setups')
          .update(setupData)
          .eq('id', setupId);
        
        if (error) throw error;
        
        toast.success('Setup progress updated');
      } else {
        // Create new record
        const { data, error } = await supabase
          .from('business_setups')
          .insert(setupData)
          .select()
          .single();
        
        if (error) throw error;
        
        setSetupId(data.id);
        toast.success('Setup progress saved');
        
        // Update URL with the new ID
        navigate(`/business-setup?id=${data.id}`, { replace: true });
      }
    } catch (error) {
      console.error('Error saving progress:', error);
      toast.error('Failed to save progress');
    } finally {
      setSaving(false);
    }
  };

  const handleNext = async () => {
    // Validate current step
    if (currentStep === 'business-type') {
      if (!formData.businessName || !formData.industry || !formData.structure) {
        toast.error('Please fill out all required fields');
        return;
      }
      
      // Save progress before proceeding
      await saveProgress();
      setCurrentStep('documents');
    } else if (currentStep === 'documents') {
      // Save progress before proceeding
      await saveProgress();
      setCurrentStep('virtual-office');
    } else if (currentStep === 'virtual-office') {
      await saveProgress();
      setCurrentStep('digital-tools');
    } else if (currentStep === 'digital-tools') {
      await saveProgress();
      setCurrentStep('payment');
    } else if (currentStep === 'payment') {
      // Process actual payment and wait for server verification
      try {
        setSaving(true);
        
        if (!user || !setupId) {
          toast.error('Authentication required for payment');
          return;
        }

        // Initiate payment via process-payment edge function
        const { data: paymentData, error: paymentError } = await supabase.functions.invoke('process-payment', {
          body: {
            amount: 56300, // $563 converted to kobo
            orderId: setupId,
            orderDescription: `Business Setup - ${formData.businessName}`,
            customerName: formData.businessName,
            customerEmail: user.email!,
            paymentGateway: 'paystack',
            currency: 'NGN',
            paymentContext: 'business_setup',
            paymentMetadata: {
              setupId,
              businessStructure: formData.structure,
              industry: formData.industry
            }
          }
        });

        if (paymentError || !paymentData?.success) {
          throw new Error(paymentData?.message || 'Payment initiation failed');
        }

        // Store reference for post-payment verification
        localStorage.setItem('businessSetupPaymentRef', paymentData.reference);
        localStorage.setItem('businessSetupId', setupId);

        // Redirect to payment gateway (user will return via callback)
        window.location.href = paymentData.redirectUrl;
        
      } catch (error) {
        console.error('Error initiating payment:', error);
        toast.error('Payment initiation failed. Please try again.');
      } finally {
        setSaving(false);
      }
    }
  };

  const handleManageDocuments = () => {
    if (!setupId) {
      toast.error('Please save your business information first');
      return;
    }
    
    navigate(`/document-management?setupId=${setupId}`);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Business Setup</h1>
      <p className="text-muted-foreground mb-8">
        Complete this process to set up your business with our services.
      </p>

      <Tabs value={currentStep} className="mb-8">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="business-type">Business Type</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="virtual-office">Virtual Office</TabsTrigger>
          <TabsTrigger value="digital-tools">Digital Tools</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
        </TabsList>

        <TabsContent value="business-type">
          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
              <CardDescription>
                Enter the basic details about your business.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="businessName">Business Name</Label>
                <Input 
                  id="businessName"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleInputChange}
                  placeholder="Enter your business name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Select 
                  value={formData.industry} 
                  onValueChange={(value) => handleSelectChange('industry', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an industry" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="healthcare">Healthcare</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="retail">Retail</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="structure">Business Structure</Label>
                <Select 
                  value={formData.structure} 
                  onValueChange={(value) => handleSelectChange('structure', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a business structure" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sole-proprietorship">Sole Proprietorship</SelectItem>
                    <SelectItem value="llc">Limited Liability Company (LLC)</SelectItem>
                    <SelectItem value="corporation">Corporation</SelectItem>
                    <SelectItem value="partnership">Partnership</SelectItem>
                    <SelectItem value="non-profit">Non-Profit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Business Description</Label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full min-h-[120px] p-2 border rounded-md"
                  placeholder="Describe your business and its goals"
                />
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button 
                variant="outline" 
                onClick={saveProgress} 
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Progress'}
              </Button>
              <Button onClick={handleNext} disabled={saving}>Next Step</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Required Documents</CardTitle>
              <CardDescription>
                Submit necessary documentation for your business registration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="bg-muted/20 p-4 rounded-lg border border-dashed mb-4">
                  <h3 className="font-medium text-lg flex items-center mb-2">
                    <FileText className="mr-2 h-5 w-5 text-primary" />
                    Document Submission
                  </h3>
                  <p className="text-sm mb-4">
                    Based on your selected business structure ({formData.structure}), 
                    you'll need to submit the following documents:
                  </p>
                  <ul className="space-y-2 mb-4">
                    <li className="flex items-start">
                      <CheckSquare className="h-5 w-5 text-primary mr-2 mt-0.5" />
                      <div>
                        <p className="font-medium">Employer Identification Number (EIN)</p>
                        <p className="text-sm text-muted-foreground">Federal Tax ID for your business</p>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <CheckSquare className="h-5 w-5 text-primary mr-2 mt-0.5" />
                      <div>
                        <p className="font-medium">Articles of Incorporation/Organization</p>
                        <p className="text-sm text-muted-foreground">Official formation document for your business entity</p>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <CheckSquare className="h-5 w-5 text-primary mr-2 mt-0.5" />
                      <div>
                        <p className="font-medium">Operating Agreement</p>
                        <p className="text-sm text-muted-foreground">Document outlining ownership and operating procedures</p>
                      </div>
                    </li>
                  </ul>
                  <p className="text-sm text-muted-foreground italic">
                    Note: Document requirements may vary based on your location and business type. 
                    Our team will guide you through any additional requirements.
                  </p>
                </div>

                <div className="flex justify-center">
                  <Button 
                    onClick={handleManageDocuments} 
                    className="w-full"
                    disabled={!setupId}
                    size="lg"
                  >
                    <FileText className="mr-2 h-5 w-5" />
                    Manage & Upload Documents
                  </Button>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep('business-type')}
              >
                Previous Step
              </Button>
              <Button onClick={handleNext}>Next Step</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="virtual-office">
          <Card>
            <CardHeader>
              <CardTitle>Virtual Office Setup</CardTitle>
              <CardDescription>
                Choose your virtual office services.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="border-2 hover:border-primary cursor-pointer">
                    <CardHeader>
                      <CardTitle className="text-lg">Basic</CardTitle>
                      <CardDescription>$99/month</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        <li>• Business Address</li>
                        <li>• Mail Forwarding</li>
                        <li>• Virtual Phone Number</li>
                      </ul>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-2 border-primary cursor-pointer">
                    <CardHeader>
                      <CardTitle className="text-lg">Professional</CardTitle>
                      <CardDescription>$199/month</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        <li>• Business Address</li>
                        <li>• Mail Handling & Scanning</li>
                        <li>• Virtual Phone Number</li>
                        <li>• Call Forwarding</li>
                        <li>• 5 hours Meeting Room/month</li>
                      </ul>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-2 hover:border-primary cursor-pointer">
                    <CardHeader>
                      <CardTitle className="text-lg">Enterprise</CardTitle>
                      <CardDescription>$299/month</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        <li>• Premium Business Address</li>
                        <li>• Mail Handling & Scanning</li>
                        <li>• Virtual Phone Number</li>
                        <li>• Dedicated Receptionist</li>
                        <li>• 10 hours Meeting Room/month</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep('documents')}
              >
                Previous Step
              </Button>
              <Button onClick={handleNext}>Next Step</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="digital-tools">
          <Card>
            <CardHeader>
              <CardTitle>Digital Tools</CardTitle>
              <CardDescription>
                Select the digital tools you need for your business.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="border p-4 hover:border-primary cursor-pointer">
                    <CardHeader className="p-0">
                      <CardTitle className="text-lg">Email Suite</CardTitle>
                      <CardDescription>$5/user/month</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 mt-2">
                      <p>Professional email with your domain name.</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="border p-4 hover:border-primary cursor-pointer">
                    <CardHeader className="p-0">
                      <CardTitle className="text-lg">Website Builder</CardTitle>
                      <CardDescription>$15/month</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 mt-2">
                      <p>Easy to use website builder with templates.</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="border p-4 hover:border-primary cursor-pointer">
                    <CardHeader className="p-0">
                      <CardTitle className="text-lg">CRM System</CardTitle>
                      <CardDescription>$25/month</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 mt-2">
                      <p>Customer relationship management system.</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="border p-4 hover:border-primary cursor-pointer">
                    <CardHeader className="p-0">
                      <CardTitle className="text-lg">Accounting Software</CardTitle>
                      <CardDescription>$20/month</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 mt-2">
                      <p>Manage invoices, expenses, and financial reports.</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep('virtual-office')}
              >
                Previous Step
              </Button>
              <Button onClick={handleNext}>Next Step</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle>Payment Summary</CardTitle>
              <CardDescription>
                Review your selections and complete your payment.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <h3 className="font-medium">Your Selected Services</h3>
                
                <div className="border rounded-md p-4 space-y-3">
                  <div className="flex justify-between">
                    <span>Business Registration ({formData.structure})</span>
                    <span>$299</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Professional Virtual Office</span>
                    <span>$199/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Digital Tools</span>
                    <span>$65/month</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-bold">
                    <span>Total Initial Payment</span>
                    <span>$563</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground text-sm">
                    <span>Recurring Monthly</span>
                    <span>$264/month</span>
                  </div>
                </div>
                
                <div className="pt-4">
                  <h3 className="font-medium mb-2">Payment Method</h3>
                  {/* In a real app, you would integrate a payment provider like Stripe here */}
                  <div className="border rounded-md p-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <input type="radio" id="card" name="paymentMethod" checked readOnly />
                      <Label htmlFor="card">Credit/Debit Card</Label>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="cardNumber">Card Number</Label>
                        <Input id="cardNumber" placeholder="1234 5678 9012 3456" />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label htmlFor="expiry">Expiry Date</Label>
                          <Input id="expiry" placeholder="MM/YY" />
                        </div>
                        <div>
                          <Label htmlFor="cvc">CVC</Label>
                          <Input id="cvc" placeholder="123" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep('digital-tools')}
              >
                Previous Step
              </Button>
              <Button onClick={handleNext} disabled={saving}>
                {saving ? 'Processing...' : 'Complete Payment'}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BusinessSetup;
