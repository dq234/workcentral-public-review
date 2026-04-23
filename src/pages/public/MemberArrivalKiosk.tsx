import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  Users, 
  Mail, 
  Phone, 
  MapPin, 
  CheckCircle, 
  AlertCircle,
  WifiOff,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Clock,
  Briefcase,
  Home,
  Monitor,
  Coffee,
  UserCircle,
  HelpCircle
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useKioskWorkspaceId } from '@/hooks/useKioskWorkspace';
import { useKioskMemberCheckIn, type MemberType } from '@/hooks/useKioskMemberCheckIn';
import { memberKioskAnalytics } from '@/lib/kioskAnalytics';
import { LocationSelector } from '@/components/reception/LocationSelector';
import { getAvailableLocations } from '@/data/locations';
import { useNavigate } from 'react-router-dom';

type Step = 'location' | 'lookup' | 'type' | 'success' | 'error';

interface MemberTypeOption {
  value: MemberType;
  label: string;
  icon: React.ElementType;
  gradient: string;
  description: string;
}

const MEMBER_TYPES: MemberTypeOption[] = [
  { 
    value: 'private_office', 
    label: 'Private Office', 
    icon: Building2, 
    gradient: 'from-blue-500 to-blue-600',
    description: 'Dedicated office suite member'
  },
  { 
    value: 'virtual_office', 
    label: 'Virtual Office', 
    icon: Monitor, 
    gradient: 'from-purple-500 to-purple-600',
    description: 'Virtual office client visiting'
  },
  { 
    value: 'coworking', 
    label: 'Coworking', 
    icon: Coffee, 
    gradient: 'from-orange-500 to-orange-600',
    description: 'Shared workspace member'
  },
  { 
    value: 'shared_space', 
    label: 'Shared Space', 
    icon: Users, 
    gradient: 'from-green-500 to-green-600',
    description: 'Flexible desk / hot desk'
  },
  { 
    value: 'unknown', 
    label: 'Not sure', 
    icon: HelpCircle, 
    gradient: 'from-gray-500 to-gray-600',
    description: 'We\'ll help you figure it out'
  },
];

const MemberArrivalKiosk: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const workspaceId = useKioskWorkspaceId();
  const { checkIn, isCheckingIn, error: checkInError, reset: resetCheckIn, isOnline, pendingCount } = useKioskMemberCheckIn(workspaceId);
  
  const [currentTime, setCurrentTime] = useState(new Date());
  const [step, setStep] = useState<Step>('location');
  const [locationId, setLocationId] = useState('');
  const [lookupMethod, setLookupMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [memberType, setMemberType] = useState<MemberType | null>(null);
  const [successData, setSuccessData] = useState<{ memberName?: string; checkedInAt?: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  
  // Get default location
  const defaultLocationId = React.useMemo(() => {
    const locations = getAvailableLocations();
    const availableLocations = locations.filter(loc => loc.status === 'available');
    return availableLocations.length > 0 ? availableLocations[0].id : '';
  }, []);

  // Initialize location with default (but don't auto-advance)
  useEffect(() => {
    if (defaultLocationId && !locationId) {
      setLocationId(defaultLocationId);
    }
  }, [defaultLocationId, locationId]);

  // Handle continue from location step (when a location is already selected)
  const handleLocationContinue = () => {
    if (locationId) {
      memberKioskAnalytics.stepComplete('location_selected', { location_id: locationId }, workspaceId, locationId);
      setStep('lookup');
    }
  };

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Track session start on mount
  useEffect(() => {
    memberKioskAnalytics.resetSession();
    memberKioskAnalytics.sessionStart(workspaceId, locationId || undefined);
  }, [workspaceId]);

  const handleLocationSelect = (id: string) => {
    setLocationId(id);
    memberKioskAnalytics.stepComplete('location_selected', { location_id: id }, workspaceId, id);
    setStep('lookup');
  };

  const handleLookupSubmit = () => {
    const lookup = lookupMethod === 'email' ? email.trim() : phone.trim();
    if (!lookup) {
      toast({
        title: "Input Required",
        description: `Please enter your ${lookupMethod === 'email' ? 'email address' : 'phone number'}`,
        variant: "destructive"
      });
      return;
    }
    
    memberKioskAnalytics.stepComplete('lookup_entered', { method: lookupMethod }, workspaceId, locationId);
    setStep('type');
  };

  const handleMemberTypeSelect = async (type: MemberType) => {
    setMemberType(type);
    memberKioskAnalytics.stepComplete('type_selected', { member_type: type }, workspaceId, locationId);
    
    // Proceed with check-in
    const result = await checkIn({
      workspaceId,
      locationId,
      memberLookup: {
        email: lookupMethod === 'email' ? email.trim() : undefined,
        phone: lookupMethod === 'phone' ? phone.trim() : undefined,
      },
      memberType: type,
    });

    if (result.ok) {
      setSuccessData({
        memberName: result.memberName,
        checkedInAt: result.checkedInAt,
      });
      if (result.queued_offline) {
        toast({
          title: "Checked in (offline)",
          description: "Your check-in will be synced when connectivity is restored.",
        });
      }
      setStep('success');
    } else {
      setErrorMessage(result.error || 'Check-in failed. Please try again.');
      setStep('error');
    }
  };

  const handleReset = () => {
    setStep('location');
    setEmail('');
    setPhone('');
    setMemberType(null);
    setSuccessData(null);
    setErrorMessage('');
    resetCheckIn();
    memberKioskAnalytics.resetSession();
    memberKioskAnalytics.sessionStart(workspaceId, locationId || undefined);
  };

  const handleBackToVisitor = () => {
    navigate('/kiosk');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <Helmet>
        <title>Member Arrival - WorkCentral</title>
        <meta name="description" content="Member check-in kiosk for WorkCentral members" />
      </Helmet>

      {/* Header */}
      <header className="p-6 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleBackToVisitor}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                WorkCentral — Member Arrival
              </h1>
              <p className="text-sm text-muted-foreground">Welcome back! Let us know you're here.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{currentTime.toLocaleTimeString()}</span>
          </div>
        </div>
      </header>

      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 px-6 py-2">
          <div className="container mx-auto flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400">
            <WifiOff className="h-4 w-4" />
            <span>You're offline. Check-ins will be saved and synced when connectivity returns.</span>
            {pendingCount > 0 && (
              <Badge variant="outline" className="ml-auto border-amber-500/50 text-amber-700 dark:text-amber-400">
                {pendingCount} pending
              </Badge>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto p-6 max-w-2xl">
        <AnimatePresence mode="wait">
          {/* Step 1: Location Selection */}
          {step === 'location' && (
            <motion.div
              key="location"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    Select Your Location
                  </CardTitle>
                  <CardDescription>
                    Which WorkCentral hub are you visiting today?
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <LocationSelector
                    selectedLocationId={locationId}
                    onLocationChange={(id) => setLocationId(id)}
                  />
                  <Button 
                    onClick={handleLocationContinue} 
                    className="w-full min-h-[48px] text-base"
                    disabled={!locationId}
                  >
                    Continue
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Member Lookup */}
          {step === 'lookup' && (
            <motion.div
              key="lookup"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCircle className="h-5 w-5 text-primary" />
                    Find Your Account
                  </CardTitle>
                  <CardDescription>
                    Enter your email or phone number to check in
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <Tabs value={lookupMethod} onValueChange={(v) => setLookupMethod(v as 'email' | 'phone')}>
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="email" className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Email
                      </TabsTrigger>
                      <TabsTrigger value="phone" className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        Phone
                      </TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="email" className="mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="your.email@company.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleLookupSubmit()}
                          className="text-lg h-12"
                          autoComplete="email"
                          autoFocus
                        />
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="phone" className="mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+234 800 000 0000"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleLookupSubmit()}
                          className="text-lg h-12"
                          autoComplete="tel"
                          autoFocus
                        />
                      </div>
                    </TabsContent>
                  </Tabs>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep('location')} className="flex-1">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back
                    </Button>
                    <Button onClick={handleLookupSubmit} className="flex-1">
                      Continue
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Member Type Selection */}
          {step === 'type' && (
            <motion.div
              key="type"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    What type of member are you?
                  </CardTitle>
                  <CardDescription>
                    This helps us track space utilization
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {MEMBER_TYPES.map((type, index) => (
                      <motion.div
                        key={type.value}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.4 }}
                      >
                        <Card
                          className={`
                            relative h-32 cursor-pointer transition-all duration-300 overflow-hidden
                            hover:shadow-lg hover:scale-102 active:scale-95
                            ${memberType === type.value ? 'ring-2 ring-primary shadow-xl scale-105' : ''}
                            ${isCheckingIn ? 'opacity-50 pointer-events-none' : ''}
                          `}
                          onClick={() => handleMemberTypeSelect(type.value)}
                        >
                          <div className={`absolute inset-0 bg-gradient-to-br ${type.gradient} opacity-10`} />
                          <div className="relative h-full flex flex-col items-center justify-center gap-2 p-3">
                            <div className={`
                              w-12 h-12 rounded-full bg-gradient-to-br ${type.gradient} 
                              flex items-center justify-center shadow-lg
                            `}>
                              <type.icon className="h-6 w-6 text-white" />
                            </div>
                            <div className="text-center">
                              <h3 className="font-semibold text-sm">{type.label}</h3>
                              <p className="text-xs text-muted-foreground mt-0.5">{type.description}</p>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                  
                  <div className="mt-6">
                    <Button variant="outline" onClick={() => setStep('lookup')} disabled={isCheckingIn}>
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {isCheckingIn && (
                <Card className="border-primary/50">
                  <CardContent className="p-6 text-center">
                    <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                    <p className="text-muted-foreground">Checking you in...</p>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          )}

          {/* Success Screen */}
          {step === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              <Card className="border-green-500/50 bg-green-50/50 dark:bg-green-950/10">
                <CardContent className="p-8 text-center space-y-6">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                    className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-xl"
                  >
                    <CheckCircle className="h-12 w-12 text-white" />
                  </motion.div>
                  
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-green-700 dark:text-green-400">
                      Welcome!
                    </h2>
                    {successData?.memberName && (
                      <p className="text-xl text-muted-foreground">
                        {successData.memberName}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-center gap-2 text-green-600">
                    <Sparkles className="h-5 w-5" />
                    <span className="font-medium">You're all checked in</span>
                  </div>
                  
                  {successData?.checkedInAt && (
                    <p className="text-sm text-muted-foreground">
                      Checked in at {new Date(successData.checkedInAt).toLocaleTimeString()}
                    </p>
                  )}
                  
                  <Button onClick={handleReset} size="lg" className="mt-4">
                    Done
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Error Screen */}
          {step === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              <Card className="border-destructive/50 bg-destructive/5">
                <CardContent className="p-8 text-center space-y-6">
                  <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-destructive to-red-600 flex items-center justify-center shadow-xl">
                    <AlertCircle className="h-12 w-12 text-white" />
                  </div>
                  
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-destructive">
                      Check-in Failed
                    </h2>
                    <p className="text-muted-foreground">
                      {errorMessage}
                    </p>
                  </div>
                  
                  <div className="flex flex-col gap-3">
                    <Button onClick={handleReset} size="lg">
                      Try Again
                    </Button>
                    <Button variant="outline" onClick={handleBackToVisitor}>
                      Check In as Visitor Instead
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default MemberArrivalKiosk;
