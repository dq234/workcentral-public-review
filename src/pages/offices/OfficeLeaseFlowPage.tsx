import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { 
  Building2, Calendar as CalendarIcon, Clock, Users, MapPin, 
  ArrowLeft, ArrowRight, Check, AlertCircle, Loader2, CreditCard
} from 'lucide-react';
import { format, addMonths, addDays } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useOfficeSuiteLeases, SuiteAvailability } from '@/hooks/useOfficeSuiteLeases';
import { useWorkspaceResources, WorkspaceResource } from '@/hooks/useWorkspaceResources';
import { toast } from 'sonner';
import { PaymentIntegration } from '@/components/booking/PaymentIntegration';
import { cn } from '@/lib/utils';

type LeaseStep = 'suite' | 'terms' | 'customer' | 'payment' | 'confirmation';

interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
}

const TERM_OPTIONS = [
  { value: 1, label: '1 Month', unit: 'month', discount: 0 },
  { value: 3, label: '3 Months', unit: 'quarter', discount: 5 },
  { value: 6, label: '6 Months', unit: 'month', discount: 7.5 },
  { value: 12, label: '12 Months', unit: 'year', discount: 10 },
];

const OfficeLeaseFlowPage: React.FC = () => {
  const { locationSlug, suiteSlug } = useParams<{ locationSlug: string; suiteSlug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const { resources, loading: resourcesLoading } = useWorkspaceResources();
  const { getSuiteAvailability, placeSuiteHold } = useOfficeSuiteLeases();

  const [currentStep, setCurrentStep] = useState<LeaseStep>('suite');
  const [selectedSuite, setSelectedSuite] = useState<WorkspaceResource | null>(null);
  const [availability, setAvailability] = useState<SuiteAvailability | null>(null);
  const [termMonths, setTermMonths] = useState(12);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [holdId, setHoldId] = useState<string | null>(null);
  const [leaseId, setLeaseId] = useState<string | null>(null);
  const [invoiceId, setInvoiceId] = useState<string | null>(null);

  // Find suite from slug
  useEffect(() => {
    if (!resourcesLoading && resources.length > 0 && suiteSlug && locationSlug) {
      const suite = resources.find(r => {
        const nameSlug = r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const locMatch = r.location_id.includes(locationSlug) || locationSlug.includes(r.location_id.replace('alaka-estate', 'alaka'));
        return r.service_category === 'private-office' && nameSlug.includes(suiteSlug.replace(/-/g, '')) && locMatch;
      });
      
      if (suite) {
        setSelectedSuite(suite);
        loadAvailability(suite.id);
      }
    }
  }, [resources, resourcesLoading, suiteSlug, locationSlug]);

  // Check for pre-selected suite from query params
  useEffect(() => {
    const suiteId = searchParams.get('suite');
    if (suiteId && resources.length > 0) {
      const suite = resources.find(r => r.id === suiteId && r.service_category === 'private-office');
      if (suite) {
        setSelectedSuite(suite);
        loadAvailability(suite.id);
      }
    }
  }, [searchParams, resources]);

  const loadAvailability = async (suiteId: string) => {
    const avail = await getSuiteAvailability(suiteId);
    if (avail) {
      setAvailability(avail);
      // Set minimum start date
      if (avail.available_from_date) {
        const availDate = new Date(avail.available_from_date);
        if (availDate > startDate) {
          setStartDate(availDate);
        }
      }
    }
  };

  // Get private office suites
  const privateOfficeSuites = useMemo(() => {
    return resources.filter(r => r.service_category === 'private-office' && r.status === 'available');
  }, [resources]);

  // Calculate pricing
  const pricing = useMemo(() => {
    if (!selectedSuite) return { monthly: 0, deposit: 0, total: 0, discountPercent: 0 };
    
    const monthly = selectedSuite.monthly_rate || 0;
    const termOption = TERM_OPTIONS.find(t => t.value === termMonths);
    const discountPercent = termOption?.discount || 0;
    const subtotal = monthly * termMonths;
    const discount = subtotal * (discountPercent / 100);
    const total = subtotal - discount;
    const deposit = monthly; // 1 month deposit

    return {
      monthly,
      deposit,
      subtotal,
      discount,
      discountPercent,
      total: total + deposit,
      rent: total
    };
  }, [selectedSuite, termMonths]);

  const minStartDate = useMemo(() => {
    if (availability?.available_from_date) {
      return new Date(availability.available_from_date);
    }
    return new Date();
  }, [availability]);

  const handleSuiteSelect = async (suite: WorkspaceResource) => {
    setSelectedSuite(suite);
    await loadAvailability(suite.id);
    setCurrentStep('terms');
  };

  const handleTermsConfirm = () => {
    if (!availability?.can_place_hold && availability?.is_occupied_now) {
      toast.error('This suite is not available for reservation yet');
      return;
    }
    setCurrentStep('customer');
  };

  const handleCustomerSubmit = async () => {
    if (!selectedSuite) return;
    
    setIsProcessing(true);
    try {
      // Place hold first
      const termUnit = termMonths >= 12 ? 'year' : termMonths >= 3 ? 'quarter' : 'month';
      const termCount = termMonths >= 12 ? Math.floor(termMonths / 12) : termMonths >= 3 ? Math.floor(termMonths / 3) : termMonths;

      const holdResult = await placeSuiteHold(
        selectedSuite.id,
        startDate,
        `${customerInfo.firstName} ${customerInfo.lastName}`,
        customerInfo.email,
        customerInfo.phone,
        termUnit,
        termCount
      );

      if (!holdResult?.success) {
        throw new Error(holdResult?.error || 'Failed to place hold');
      }

      setHoldId(holdResult.hold_id);

      // Use DB-issued invoice number via canonical adapter
      const { getCanonicalInvoiceNumber } = await import('@/services/canonicalInvoiceAdapter');
      const invoiceNum = await getCanonicalInvoiceNumber();

      // Create invoice for the lease using any to bypass type checking for new fields
      const client: any = supabase;
      const { data: invoiceData, error: invoiceError } = await client
        .from('finance_invoices')
        .insert({
          invoice_number: invoiceNum || `WC-INV-${new Date().getFullYear()}-FALLBACK`,
          invoice_date: new Date().toISOString().split('T')[0],
          due_date: new Date().toISOString().split('T')[0],
          status: 'draft',
          total_amount: pricing.total,
          notes: `Office Lease: ${selectedSuite.name} - ${termMonths} months starting ${format(startDate, 'MMM d, yyyy')}`,
          workspace_id: null
        })
        .select()
        .single();

      if (invoiceError) {
        console.error('Invoice creation error:', invoiceError);
        // Continue anyway - payment can still work
      } else {
        setInvoiceId(invoiceData.id);
        
        // Add invoice items
        await supabase.from('finance_invoice_items').insert([
          {
            invoice_id: invoiceData.id,
            description: `${selectedSuite.name} - ${termMonths} month lease`,
            quantity: termMonths,
            unit_price: pricing.monthly,
            total_amount: pricing.rent
          },
          {
            invoice_id: invoiceData.id,
            description: 'Security Deposit (1 month)',
            quantity: 1,
            unit_price: pricing.deposit,
            total_amount: pricing.deposit
          }
        ]);
      }

      setCurrentStep('payment');
    } catch (err: any) {
      console.error('Error processing lease:', err);
      toast.error(err.message || 'Failed to process lease request');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePaymentSuccess = async () => {
    try {
      // Convert hold to lease
      if (holdId) {
        const { data, error } = await supabase.rpc('convert_hold_to_lease' as any, {
          p_hold_id: holdId
        });

        if (error) throw error;
        
        const result = data as any;
        if (result?.lease_id) {
          setLeaseId(result.lease_id);
          
          // Update lease with invoice ID and activate
          await supabase
            .from('office_suite_leases')
            .update({ 
              status: 'ACTIVE',
              invoice_id: invoiceId,
              tenant_company: customerInfo.company
            })
            .eq('id', result.lease_id);
        }
      }

      setCurrentStep('confirmation');
      toast.success('Lease activated successfully!');
    } catch (err) {
      console.error('Error activating lease:', err);
      toast.error('Payment successful but lease activation failed. Please contact support.');
    }
  };

  const handlePaymentCancel = () => {
    setCurrentStep('customer');
  };

  const progress = {
    suite: 20,
    terms: 40,
    customer: 60,
    payment: 80,
    confirmation: 100
  }[currentStep];

  if (resourcesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Lease Private Office | Workcentral</title>
        <meta name="description" content="Lease a private office suite at Workcentral. Flexible terms and premium locations." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Private Office Lease</h1>
            <p className="text-muted-foreground">Secure your dedicated office space with flexible terms</p>
          </div>

          {/* Progress */}
          <Progress value={progress} className="h-2 mb-8" />

          {/* Step: Suite Selection */}
          {currentStep === 'suite' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Select Your Office Suite</h2>
                <Button variant="outline" onClick={() => navigate('/office-solutions/private-offices')}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Browse All
                </Button>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {privateOfficeSuites.map(suite => (
                  <Card 
                    key={suite.id} 
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-lg",
                      selectedSuite?.id === suite.id && "ring-2 ring-primary"
                    )}
                    onClick={() => handleSuiteSelect(suite)}
                  >
                    <div className="aspect-video relative overflow-hidden rounded-t-lg">
                      <img 
                        src={suite.image_url || '/placeholder.svg'} 
                        alt={suite.name}
                        className="w-full h-full object-cover"
                      />
                      <Badge className="absolute top-2 right-2" variant="secondary">
                        {suite.capacity_min}-{suite.capacity_max} people
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg">{suite.name}</h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3" />
                        {suite.location_id.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </p>
                      <div className="mt-3 flex items-baseline justify-between">
                        <span className="text-2xl font-bold">₦{suite.monthly_rate?.toLocaleString()}</span>
                        <span className="text-sm text-muted-foreground">/month</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {privateOfficeSuites.length === 0 && (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No private offices available at the moment.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Step: Terms Selection */}
          {currentStep === 'terms' && selectedSuite && (
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-6">
                <Button variant="outline" onClick={() => setCurrentStep('suite')}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Suites
                </Button>

                {/* Availability Status */}
                {availability && (
                  <Card className={availability.is_occupied_now ? "border-amber-500" : "border-green-500"}>
                    <CardContent className="py-4">
                      <div className="flex items-center gap-3">
                        {availability.is_occupied_now ? (
                          <>
                            <AlertCircle className="h-5 w-5 text-amber-500" />
                            <div>
                              <p className="font-medium">Currently Occupied</p>
                              <p className="text-sm text-muted-foreground">
                                Available from {availability.available_from_date ? format(new Date(availability.available_from_date), 'MMMM d, yyyy') : 'TBD'}
                              </p>
                            </div>
                          </>
                        ) : (
                          <>
                            <Check className="h-5 w-5 text-green-500" />
                            <div>
                              <p className="font-medium text-green-700">Available Now</p>
                              <p className="text-sm text-muted-foreground">Ready for immediate move-in</p>
                            </div>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Term Selection */}
                <Card>
                  <CardHeader>
                    <CardTitle>Lease Term</CardTitle>
                    <CardDescription>Longer terms get bigger discounts</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {TERM_OPTIONS.map(term => (
                        <Button
                          key={term.value}
                          variant={termMonths === term.value ? "default" : "outline"}
                          className="h-auto py-4 flex-col"
                          onClick={() => setTermMonths(term.value)}
                        >
                          <span className="font-bold text-lg">{term.label}</span>
                          {term.discount > 0 && (
                            <Badge variant="secondary" className="mt-1">
                              {term.discount}% off
                            </Badge>
                          )}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Start Date */}
                <Card>
                  <CardHeader>
                    <CardTitle>Start Date</CardTitle>
                    <CardDescription>When would you like to move in?</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {format(startDate, 'MMMM d, yyyy')}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={startDate}
                          onSelect={(date) => date && setStartDate(date)}
                          disabled={(date) => date < minStartDate}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    {availability?.is_occupied_now && (
                      <p className="text-sm text-amber-600 mt-2">
                        Note: This suite becomes available on {format(minStartDate, 'MMMM d, yyyy')}
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Button onClick={handleTermsConfirm} size="lg" className="w-full">
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>

              {/* Sidebar - Order Summary */}
              <div>
                <Card className="sticky top-4">
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-3">
                      <img 
                        src={selectedSuite.image_url || '/placeholder.svg'}
                        alt={selectedSuite.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-semibold">{selectedSuite.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {selectedSuite.capacity_min}-{selectedSuite.capacity_max} people
                        </p>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Monthly Rent</span>
                        <span>₦{pricing.monthly.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Term</span>
                        <span>{termMonths} months</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>₦{pricing.subtotal?.toLocaleString()}</span>
                      </div>
                      {pricing.discountPercent > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Discount ({pricing.discountPercent}%)</span>
                          <span>-₦{pricing.discount?.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Security Deposit</span>
                        <span>₦{pricing.deposit.toLocaleString()}</span>
                      </div>
                    </div>

                    <Separator />

                    <div className="flex justify-between font-bold text-lg">
                      <span>Total Due</span>
                      <span>₦{pricing.total.toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Step: Customer Information */}
          {currentStep === 'customer' && selectedSuite && (
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-6">
                <Button variant="outline" onClick={() => setCurrentStep('terms')}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Terms
                </Button>

                <Card>
                  <CardHeader>
                    <CardTitle>Your Information</CardTitle>
                    <CardDescription>We'll use this to set up your lease</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name *</Label>
                        <Input
                          id="firstName"
                          value={customerInfo.firstName}
                          onChange={(e) => setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name *</Label>
                        <Input
                          id="lastName"
                          value={customerInfo.lastName}
                          onChange={(e) => setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={customerInfo.phone}
                        onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company">Company Name</Label>
                      <Input
                        id="company"
                        value={customerInfo.company}
                        onChange={(e) => setCustomerInfo(prev => ({ ...prev, company: e.target.value }))}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Button 
                  onClick={handleCustomerSubmit} 
                  size="lg" 
                  className="w-full"
                  disabled={!customerInfo.firstName || !customerInfo.lastName || !customerInfo.email || !customerInfo.phone || isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Proceed to Payment
                    </>
                  )}
                </Button>
              </div>

              {/* Sidebar */}
              <div>
                <Card className="sticky top-4">
                  <CardHeader>
                    <CardTitle>Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="font-semibold">{selectedSuite.name}</p>
                      <p className="text-sm text-muted-foreground">{termMonths} month lease</p>
                      <p className="text-sm text-muted-foreground">Starting {format(startDate, 'MMM d, yyyy')}</p>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold">
                      <span>Total Due</span>
                      <span>₦{pricing.total.toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Step: Payment */}
          {currentStep === 'payment' && selectedSuite && (
            <PaymentIntegration
              amount={pricing.total}
              bookingData={{
                service_id: invoiceId || holdId || selectedSuite.id,
                service_type: 'private-office' as any,
                contact_info: {
                  name: `${customerInfo.firstName} ${customerInfo.lastName}`,
                  email: customerInfo.email,
                  phone: customerInfo.phone,
                  company: customerInfo.company
                }
              }}
              onSuccess={handlePaymentSuccess}
              onCancel={handlePaymentCancel}
            />
          )}

          {/* Step: Confirmation */}
          {currentStep === 'confirmation' && selectedSuite && (
            <Card className="max-w-2xl mx-auto text-center">
              <CardContent className="py-12">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="h-8 w-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Lease Confirmed!</h2>
                <p className="text-muted-foreground mb-6">
                  Your lease for {selectedSuite.name} has been activated. 
                  You'll receive a confirmation email shortly.
                </p>

                <div className="bg-muted/50 rounded-lg p-4 mb-6 text-left">
                  <h3 className="font-semibold mb-2">Lease Details</h3>
                  <div className="space-y-1 text-sm">
                    <p><strong>Suite:</strong> {selectedSuite.name}</p>
                    <p><strong>Term:</strong> {termMonths} months</p>
                    <p><strong>Start Date:</strong> {format(startDate, 'MMMM d, yyyy')}</p>
                    <p><strong>End Date:</strong> {format(addMonths(startDate, termMonths), 'MMMM d, yyyy')}</p>
                    <p><strong>Monthly Rent:</strong> ₦{pricing.monthly.toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button onClick={() => navigate('/app/private-offices')}>
                    Go to Portal
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/')}>
                    Back to Home
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
};

export default OfficeLeaseFlowPage;
