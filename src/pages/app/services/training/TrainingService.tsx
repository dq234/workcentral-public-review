
import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Check, Calendar, Users, Star, Clock, CircleUser, Sparkles } from 'lucide-react';
import PaymentService from '@/components/services/payments/PaymentService';
import ServiceManagement from '@/components/services/ServiceManagement';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

// Training plans and courses
const trainingPlans = [
  {
    id: 'business-essentials',
    name: 'Business Essentials',
    description: 'Core business training for new entrepreneurs',
    price: 75000,
    features: [
      'Business fundamentals courses',
      'Access to 20+ recorded sessions',
      'Business plan templates',
      'Certificate of completion',
      'Email support'
    ],
    recommended: false,
    duration: '6 weeks',
    format: 'Online self-paced'
  },
  {
    id: 'professional-growth',
    name: 'Professional Growth',
    description: 'Comprehensive business skills development',
    price: 150000,
    features: [
      'All Business Essentials features',
      'Advanced business strategy courses',
      'Marketing and sales techniques',
      'Financial management training',
      '4 live group coaching sessions',
      'Networking opportunities',
      'Premium resource library',
      'Priority email support'
    ],
    recommended: true,
    duration: '10 weeks',
    format: 'Online with live sessions'
  },
  {
    id: 'executive-mastery',
    name: 'Executive Mastery',
    description: 'Advanced leadership and management training',
    price: 250000,
    features: [
      'All Professional Growth features',
      'Executive leadership courses',
      'Strategic decision making',
      'Global business perspectives',
      'One-on-one coaching (4 sessions)',
      'Industry-specific insights',
      'Exclusive executive events',
      'Lifetime access to updates',
      'Dedicated program advisor'
    ],
    recommended: false,
    duration: '12 weeks',
    format: 'Blended (online & in-person)'
  }
];

// Specialized courses
const specializedCourses = [
  {
    id: 'digital-marketing',
    name: 'Digital Marketing Mastery',
    description: 'Comprehensive digital marketing skills for the modern business',
    price: 80000,
    duration: '4 weeks',
    format: 'Online with workshops',
    rating: 4.8,
    students: 1240
  },
  {
    id: 'financial-management',
    name: 'Financial Management for SMEs',
    description: 'Essential financial skills for small business owners and managers',
    price: 95000,
    duration: '6 weeks',
    format: 'Online with live sessions',
    rating: 4.9,
    students: 985
  },
  {
    id: 'leadership-development',
    name: 'Leadership Development Program',
    description: 'Transformational leadership skills for emerging and established leaders',
    price: 120000,
    duration: '8 weeks',
    format: 'Blended learning',
    rating: 4.7,
    students: 1876
  },
  {
    id: 'business-analytics',
    name: 'Business Analytics & Data-Driven Decisions',
    description: 'Leverage data for strategic business decision making',
    price: 100000,
    duration: '5 weeks',
    format: 'Online with case studies',
    rating: 4.6,
    students: 756
  }
];

// Consulting services
const consultingServices = [
  {
    id: 'business-strategy',
    name: 'Business Strategy Consulting',
    description: 'Custom strategic planning and implementation support',
    startingPrice: 200000,
    deliverables: [
      'Business assessment',
      'Strategic planning workshop',
      'Implementation roadmap',
      'Follow-up support'
    ]
  },
  {
    id: 'operational-efficiency',
    name: 'Operational Efficiency Consulting',
    description: 'Streamline processes and maximize productivity',
    startingPrice: 180000,
    deliverables: [
      'Operational assessment',
      'Process mapping',
      'Efficiency recommendations',
      'Implementation support'
    ]
  },
  {
    id: 'market-expansion',
    name: 'Market Expansion Strategy',
    description: 'Develop strategies to enter new markets or segments',
    startingPrice: 250000,
    deliverables: [
      'Market research and analysis',
      'Expansion strategy development',
      'Market entry plan',
      'Risk assessment',
      'Implementation guidance'
    ]
  }
];

// Default empty service data for management tab
const defaultServiceData = {
  name: '',
  description: '',
  status: 'active' as const,
  subscriptionId: '',
  startDate: new Date().toISOString(),
  endDate: '',
  features: [] as string[],
  contactEmail: 'training@workcentral.com',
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
  progress: 0,
  completedModules: 0,
  totalModules: 0,
  nextSession: ''
};

const TrainingService: React.FC = () => {
  const [activeTab, setActiveTab] = useState('programs');
  const [selectedProgram, setSelectedProgram] = useState<null | typeof trainingPlans[0]>(null);
  const [selectedCourse, setSelectedCourse] = useState<null | typeof specializedCourses[0]>(null);
  const [selectedService, setSelectedService] = useState<null | typeof consultingServices[0]>(null);
  const [serviceType, setServiceType] = useState<'program' | 'course' | 'consulting'>('program');
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false);
  const navigate = useNavigate();

  // Check if user has an active training plan from localStorage
  useEffect(() => {
    const subscriptions = JSON.parse(localStorage.getItem('activeSubscriptions') || '[]');
    const existingSubscription = subscriptions.find((sub: any) => 
      sub.service.includes('Training') && sub.status === 'active'
    );
    
    if (existingSubscription) {
      setHasActiveSubscription(true);
      setActiveTab('manage');
    }
  }, []);

  const handleSelectProgram = (program: typeof trainingPlans[0]) => {
    setSelectedProgram(program);
    setSelectedCourse(null);
    setSelectedService(null);
    setServiceType('program');
    setActiveTab('payment');
  };

  const handleSelectCourse = (course: typeof specializedCourses[0]) => {
    setSelectedCourse(course);
    setSelectedProgram(null);
    setSelectedService(null);
    setServiceType('course');
    setActiveTab('payment');
  };

  const handleSelectConsulting = (service: typeof consultingServices[0]) => {
    setSelectedService(service);
    setSelectedProgram(null);
    setSelectedCourse(null);
    setServiceType('consulting');
    setActiveTab('payment');
  };

  const handlePaymentSuccess = (reference: string) => {
    toast.success(`Training enrollment successful! Reference: ${reference}`);
    setHasActiveSubscription(true);
    setActiveTab('manage');
    
    // Add to localStorage
    const subscriptions = JSON.parse(localStorage.getItem('activeSubscriptions') || '[]');
    subscriptions.push({
      id: 'sub-train-' + Math.floor(Math.random() * 10000),
      service: `Training - ${selectedProgram?.name || selectedCourse?.name || selectedService?.name}`,
      status: 'active',
      startDate: new Date().toISOString(),
      reference: reference
    });
    localStorage.setItem('activeSubscriptions', JSON.stringify(subscriptions));
  };

  const handleUpdateSettings = (settings: { notifications: boolean; autoRenew: boolean }) => {
    toast.success('Settings updated successfully');
    console.log('Updated settings:', settings);
  };

  const handleChangePlan = () => {
    setActiveTab('programs');
  };

  const handleCancelSubscription = () => {
    toast.success('Training enrollment cancelled');
    setHasActiveSubscription(false);
    setActiveTab('programs');
    
    // Remove from localStorage
    const subscriptions = JSON.parse(localStorage.getItem('activeSubscriptions') || '[]');
    const filteredSubscriptions = subscriptions.filter((sub: any) => 
      !sub.service.includes('Training')
    );
    localStorage.setItem('activeSubscriptions', JSON.stringify(filteredSubscriptions));
  };

  const calculatePrice = () => {
    if (serviceType === 'program' && selectedProgram) {
      return selectedProgram.price;
    } else if (serviceType === 'course' && selectedCourse) {
      return selectedCourse.price;
    } else if (serviceType === 'consulting' && selectedService) {
      return selectedService.startingPrice;
    }
    return 0;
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
          <h1 className="text-3xl font-bold">Training & Consulting</h1>
          <p className="text-muted-foreground mt-2">
            Professional development programs and business consulting services to accelerate your growth
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="w-full max-w-md mx-auto">
            <TabsTrigger value="programs">Programs</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="consulting">Consulting</TabsTrigger>
            <TabsTrigger value="payment" disabled={!selectedProgram && !selectedCourse && !selectedService}>
              Payment
            </TabsTrigger>
            <TabsTrigger value="manage" disabled={!hasActiveSubscription}>
              Manage
            </TabsTrigger>
          </TabsList>

          <TabsContent value="programs" className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold mb-6">Business Training Programs</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {trainingPlans.map((program) => (
                  <Card key={program.id} className={program.recommended ? 'border-primary' : ''}>
                    {program.recommended && (
                      <div className="bg-primary text-primary-foreground text-center py-1 text-sm font-medium">
                        Recommended
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle>{program.name}</CardTitle>
                      <CardDescription>{program.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <span className="text-3xl font-bold">₦{program.price.toLocaleString()}</span>
                        <span className="text-muted-foreground"> (one-time)</span>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            Duration: {program.duration}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            Format: {program.format}
                          </span>
                        </div>
                      </div>
                      
                      <ul className="space-y-2">
                        {program.features.map((feature, index) => (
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
                        onClick={() => handleSelectProgram(program)}
                        variant={program.recommended ? 'default' : 'outline'}
                      >
                        Enroll Now
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>

            <div className="pt-8">
              <h2 className="text-2xl font-bold mb-4">Why Choose Our Training Programs</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="flex flex-col items-center text-center">
                  <div className="rounded-full bg-primary/10 p-4 mb-4">
                    <CircleUser className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">Expert Instructors</h3>
                  <p className="text-muted-foreground">
                    Learn from industry professionals with real-world business experience.
                  </p>
                </div>
                
                <div className="flex flex-col items-center text-center">
                  <div className="rounded-full bg-primary/10 p-4 mb-4">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">Practical Skills</h3>
                  <p className="text-muted-foreground">
                    Develop actionable skills and strategies you can apply immediately.
                  </p>
                </div>
                
                <div className="flex flex-col items-center text-center">
                  <div className="rounded-full bg-primary/10 p-4 mb-4">
                    <Users className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">Networking</h3>
                  <p className="text-muted-foreground">
                    Connect with like-minded professionals and expand your business network.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="courses" className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold mb-6">Specialized Business Courses</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {specializedCourses.map((course) => (
                  <Card key={course.id}>
                    <CardHeader>
                      <CardTitle>{course.name}</CardTitle>
                      <CardDescription>{course.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <span className="text-3xl font-bold">₦{course.price.toLocaleString()}</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            Duration: {course.duration}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            Format: {course.format}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 text-amber-500" />
                          <span className="text-sm">
                            Rating: {course.rating}/5
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {course.students.toLocaleString()} students
                          </span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        className="w-full" 
                        onClick={() => handleSelectCourse(course)}
                      >
                        Enroll Now
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="consulting" className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold mb-6">Business Consulting Services</h2>
              <p className="text-muted-foreground mb-6">
                Our experienced consultants provide tailored solutions to help your business overcome challenges and reach its full potential.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {consultingServices.map((service) => (
                  <Card key={service.id}>
                    <CardHeader>
                      <CardTitle>{service.name}</CardTitle>
                      <CardDescription>{service.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <span className="text-xl font-bold">Starting at ₦{service.startingPrice.toLocaleString()}</span>
                      </div>
                      
                      <div className="mb-4">
                        <h4 className="font-medium mb-2">Deliverables</h4>
                        <ul className="space-y-2">
                          {service.deliverables.map((deliverable, index) => (
                            <li key={index} className="flex items-start">
                              <Check className="h-5 w-5 text-primary mr-2 shrink-0" />
                              <span>{deliverable}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        className="w-full" 
                        variant="outline"
                        onClick={() => handleSelectConsulting(service)}
                      >
                        Request Consultation
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>

            <div className="bg-muted p-6 rounded-lg">
              <h3 className="text-xl font-bold mb-4">Custom Consulting Solutions</h3>
              <p className="mb-4">
                Need a tailored consulting solution for your specific business challenges? 
                Our team of experts can create a customized consulting package based on your unique needs.
              </p>
              <Button variant="default" onClick={() => navigate('/contact')} className="mt-2">
                Contact Us for Custom Solutions
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="payment">
            <div className="max-w-md mx-auto">
              <h2 className="text-2xl font-bold mb-6 text-center">
                {serviceType === 'program' && selectedProgram 
                  ? `Enroll in ${selectedProgram.name}` 
                  : serviceType === 'course' && selectedCourse
                  ? `Enroll in ${selectedCourse.name}`
                  : `Book ${selectedService?.name}`}
              </h2>
              
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span>Service:</span>
                    <span className="font-medium">
                      {selectedProgram?.name || selectedCourse?.name || selectedService?.name}
                    </span>
                  </div>
                  {(serviceType === 'program' && selectedProgram) && (
                    <>
                      <div className="flex justify-between">
                        <span>Duration:</span>
                        <span className="font-medium">{selectedProgram.duration}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Format:</span>
                        <span className="font-medium">{selectedProgram.format}</span>
                      </div>
                    </>
                  )}
                  {(serviceType === 'course' && selectedCourse) && (
                    <>
                      <div className="flex justify-between">
                        <span>Duration:</span>
                        <span className="font-medium">{selectedCourse.duration}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Format:</span>
                        <span className="font-medium">{selectedCourse.format}</span>
                      </div>
                    </>
                  )}
                  {(serviceType === 'consulting' && selectedService) && (
                    <div className="text-sm text-muted-foreground">
                      <p>* Final price may vary based on the scope and requirements of your specific needs.</p>
                      <p>* Our team will contact you after payment to discuss your specific requirements.</p>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-lg">
                    <span>Total:</span>
                    <span className="font-bold">₦{calculatePrice().toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
              
              <PaymentService
                serviceName={`Training - ${selectedProgram?.name || selectedCourse?.name || selectedService?.name}`}
                serviceDescription={
                  selectedProgram?.description || 
                  selectedCourse?.description || 
                  selectedService?.description ||
                  'Training service'
                }
                amount={calculatePrice()}
                currency="NGN"
                onSuccess={handlePaymentSuccess}
              />
            </div>
          </TabsContent>

          <TabsContent value="manage">
            {hasActiveSubscription && (
              <ServiceManagement
                service={defaultServiceData}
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

export default TrainingService;
