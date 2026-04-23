import React, { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  UserCheck, Users, Briefcase, UserPlus, UserCog,
  Clock, MapPin, HelpCircle, ArrowRight,
  Mail, Phone, Search, CheckCircle, ArrowLeft,
  Building2, Sparkles, AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useKioskWorkspaceId } from '@/hooks/useKioskWorkspace';
import { KioskErrorBoundary } from '@/components/kiosk/KioskErrorBoundary';
import { NetworkStatusIndicator } from '@/components/kiosk/NetworkStatusIndicator';
import { supabase } from '@/integrations/supabase/client';
import { useKioskCheckIn } from '@/hooks/useKioskCheckIn';
import { getAvailableLocations } from '@/data/locations';
import { useToast } from '@/components/ui/use-toast';
import { getDeviceFingerprint } from '@/lib/identity/deviceFingerprint';

interface ReturningVisitorData {
  visitor_name: string;
  visitor_email: string;  // Now masked from RPC (e.g., "joh***@company.com")
  visitor_phone: string;  // Now masked from RPC (e.g., "***-1234")
  visitor_company: string;
  last_host_name: string;
  // REMOVED: last_host_id - no longer returned by masked RPC
  last_visit_at: string;
  last_location_id: string;
}

type Lane = 'home' | 'returning' | 'returning_confirm';

const LANES = [
  {
    id: 'returning' as const,
    label: "I'm a returning visitor",
    description: 'Quick check-in with your phone or email',
    icon: UserCheck,
    gradient: 'from-emerald-500 to-teal-600',
    bgGradient: 'from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20',
  },
  {
    id: 'visitor' as const,
    label: "I'm a visitor",
    description: 'Find your host and check in',
    icon: Users,
    gradient: 'from-blue-500 to-indigo-600',
    bgGradient: 'from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20',
  },
  {
    id: 'member' as const,
    label: "I'm a member",
    description: 'Coworking, private or virtual office',
    icon: Briefcase,
    gradient: 'from-amber-500 to-orange-600',
    bgGradient: 'from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20',
  },
  {
    id: 'staff' as const,
    label: "I'm a staff",
    description: 'Clock in / clock out for attendance',
    icon: UserCog,
    gradient: 'from-violet-500 to-purple-600',
    bgGradient: 'from-violet-50 to-purple-50 dark:from-violet-950/20 dark:to-purple-950/20',
  },
];

const KioskHome: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const workspaceId = useKioskWorkspaceId();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lane, setLane] = useState<Lane>('home');
  
  // Returning visitor state
  const [lookupMethod, setLookupMethod] = useState<'email' | 'phone'>('phone');
  const [lookupValue, setLookupValue] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [returningData, setReturningData] = useState<ReturningVisitorData | null>(null);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [deviceFp, setDeviceFp] = useState<string | null>(null);

  const defaultLocationId = useMemo(() => {
    const locations = getAvailableLocations();
    const available = locations.filter(loc => loc.status === 'available');
    return available.length > 0 ? available[0].id : '';
  }, []);

  const { checkIn } = useKioskCheckIn(workspaceId);

  // Capture device fingerprint on mount
  useEffect(() => {
    getDeviceFingerprint().then(fp => setDeviceFp(fp)).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLaneSelect = (laneId: string) => {
    switch (laneId) {
      case 'returning':
        setLane('returning');
        break;
      case 'visitor':
        navigate('/kiosk/visitor');
        break;
      case 'member':
        navigate('/kiosk/members');
        break;
      case 'staff':
        navigate('/kiosk/staff');
        break;
    }
  };

  const handleLookup = async () => {
    if (!lookupValue.trim()) {
      toast({ title: 'Please enter your ' + (lookupMethod === 'email' ? 'email' : 'phone number'), variant: 'destructive' });
      return;
    }

    setIsSearching(true);
    setSearchError(null);
    try {
      console.log('🔍 Looking up returning visitor:', { workspaceId, lookupMethod, lookupValue: lookupValue.trim().substring(0, 5) + '...' });
      
      const { data, error } = await supabase.rpc('kiosk_lookup_returning_visitor', {
        p_workspace_id: workspaceId,
        p_email: lookupMethod === 'email' ? lookupValue.trim() : null,
        p_phone: lookupMethod === 'phone' ? lookupValue.trim() : null,
      });

      if (error) {
        console.error('❌ Returning visitor lookup RPC error:', error);
        throw error;
      }

      const result = data as any;
      if (result?.found) {
        setReturningData({
          visitor_name: result.visitor_name || '',
          visitor_email: result.visitor_email || '',  // Already masked by RPC
          visitor_phone: result.visitor_phone || '',  // Already masked by RPC
          visitor_company: result.visitor_company || '',
          last_host_name: result.last_host_name || '',
          // host_id intentionally NOT read - masked RPC doesn't return it
          last_visit_at: result.last_visit_at || '',
          last_location_id: result.last_location_id || '',
        });
        setLane('returning_confirm');
      } else {
        toast({
          title: "No previous visit found",
          description: "Let's get you checked in for the first time!",
        });
        // Redirect to full visitor flow with prefilled data
        const param = lookupMethod === 'email' ? `email=${encodeURIComponent(lookupValue.trim())}` : `phone=${encodeURIComponent(lookupValue.trim())}`;
        navigate(`/kiosk/visitor?${param}`);
      }
    } catch (err) {
      console.error('❌ Lookup error:', err);
      const errorMsg = err instanceof Error ? err.message : 'Lookup failed';
      setSearchError(errorMsg);
      toast({ title: 'Lookup failed', description: 'Please try again or use the full check-in flow.', variant: 'destructive' });
    } finally {
      setIsSearching(false);
    }
  };

  const handleQuickCheckIn = async () => {
    if (!returningData) return;
    setIsCheckingIn(true);

    try {
      const [firstName, ...lastParts] = (returningData.visitor_name || '').split(' ');
      const result = await checkIn({
        workspace_id: workspaceId,
        location_id: returningData.last_location_id || defaultLocationId,
        first_name: firstName || 'Visitor',
        last_name: lastParts.join(' ') || '',
        email: returningData.visitor_email || undefined,
        phone: returningData.visitor_phone || undefined,
        company: returningData.visitor_company || undefined,
        purpose_of_visit: 'Returning visit',
        host_name: returningData.last_host_name || undefined,
        visitor_type: 'business',
        metadata: deviceFp ? { device_fingerprint: deviceFp } : undefined,
      });

      if (result.ok) {
        navigate('/kiosk/badge' + window.location.search);
      } else {
        toast({ title: 'Check-in failed', description: result.error || 'Please try the full check-in flow.', variant: 'destructive' });
        navigate('/kiosk/visitor');
      }
    } catch (err) {
      toast({ title: 'Check-in failed', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setIsCheckingIn(false);
    }
  };

  const handleReset = () => {
    setLane('home');
    setLookupValue('');
    setReturningData(null);
  };

  return (
    <KioskErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/3 to-accent/5 flex flex-col">
        <Helmet>
          <title>Welcome — WorkCentral Kiosk</title>
          <meta name="description" content="Visitor and member check-in kiosk for WorkCentral" />
        </Helmet>

        {/* Header */}
        <header className="p-4 sm:p-6 border-b bg-background/80 backdrop-blur-sm">
          <div className="container mx-auto flex items-center justify-between max-w-4xl">
            <div className="flex items-center gap-3">
              {lane !== 'home' && (
                <Button variant="ghost" size="icon" onClick={handleReset} className="min-h-[44px] min-w-[44px]">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              )}
              <div>
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  WorkCentral
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground">Welcome! How can we help?</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <NetworkStatusIndicator />
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span className="hidden sm:inline">{currentTime.toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-4xl">
            <AnimatePresence mode="wait">
              {/* HOME — 4 Lane Selector */}
              {lane === 'home' && (
                <motion.div
                  key="home"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center space-y-2">
                    <h2 className="text-2xl sm:text-3xl font-bold text-foreground">What brings you here today?</h2>
                    <p className="text-muted-foreground text-sm sm:text-base">Select an option to get started</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {LANES.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.4 }}
                      >
                        <Card
                          className="relative cursor-pointer transition-all duration-300 overflow-hidden hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] border-2 border-transparent hover:border-primary/20"
                          onClick={() => handleLaneSelect(item.id)}
                        >
                          <div className={`absolute inset-0 bg-gradient-to-br ${item.bgGradient} opacity-50`} />
                          <div className="relative flex items-center gap-4 p-5 sm:p-6">
                            <div className={`
                              w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${item.gradient} 
                              flex items-center justify-center shadow-lg shrink-0
                            `}>
                              <item.icon className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-base sm:text-lg text-foreground">{item.label}</h3>
                              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">{item.description}</p>
                            </div>
                            <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
                          </div>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* RETURNING VISITOR — Lookup */}
              {lane === 'returning' && (
                <motion.div
                  key="returning"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6 max-w-lg mx-auto"
                >
                  <div className="text-center space-y-2">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
                      <UserCheck className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-foreground">Welcome back!</h2>
                    <p className="text-muted-foreground">Enter your phone or email to check in quickly</p>
                  </div>

                  <Card className="p-6 space-y-4">
                    {/* Toggle method */}
                    <div className="flex gap-2">
                      <Button 
                        variant={lookupMethod === 'phone' ? 'default' : 'outline'} 
                        className="flex-1 min-h-[44px]"
                        onClick={() => setLookupMethod('phone')}
                      >
                        <Phone className="h-4 w-4 mr-2" /> Phone
                      </Button>
                      <Button 
                        variant={lookupMethod === 'email' ? 'default' : 'outline'} 
                        className="flex-1 min-h-[44px]"
                        onClick={() => setLookupMethod('email')}
                      >
                        <Mail className="h-4 w-4 mr-2" /> Email
                      </Button>
                    </div>

                    <Input
                      type={lookupMethod === 'email' ? 'email' : 'tel'}
                      placeholder={lookupMethod === 'email' ? 'your.email@company.com' : '+234 800 000 0000'}
                      value={lookupValue}
                      onChange={(e) => setLookupValue(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
                      className="text-lg h-14"
                      autoFocus
                      autoComplete={lookupMethod === 'email' ? 'email' : 'tel'}
                    />

                    <Button 
                      onClick={handleLookup} 
                      className="w-full min-h-[48px] text-base"
                      disabled={isSearching || !lookupValue.trim()}
                    >
                      {isSearching ? (
                        <><Search className="h-4 w-4 mr-2 animate-spin" /> Searching...</>
                      ) : (
                        <><Search className="h-4 w-4 mr-2" /> Find Me</>
                      )}
                    </Button>

                    {searchError && (
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{searchError}</span>
                      </div>
                    )}
                  </Card>

                  <div className="text-center">
                    <Button variant="link" onClick={() => navigate('/kiosk/visitor')} className="text-muted-foreground">
                      <HelpCircle className="h-4 w-4 mr-1" /> First time? Use full check-in
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* RETURNING VISITOR — Confirm */}
              {lane === 'returning_confirm' && returningData && (
                <motion.div
                  key="returning_confirm"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-6 max-w-lg mx-auto"
                >
                  <Card className="overflow-hidden">
                    <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-white">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-8 w-8" />
                        <div>
                          <h2 className="text-2xl font-bold">Welcome back!</h2>
                          <p className="text-emerald-100 text-sm">Confirm your details for quick check-in</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-6 space-y-4">
                      <div className="bg-muted/50 rounded-xl p-4 space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <UserCheck className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Name</p>
                            <p className="font-bold text-lg">{returningData.visitor_name}</p>
                          </div>
                        </div>
                        {returningData.visitor_company && (
                          <div className="flex items-center gap-3">
                            <Building2 className="h-4 w-4 text-muted-foreground ml-2" />
                            <span className="text-sm">{returningData.visitor_company}</span>
                          </div>
                        )}
                        {returningData.last_host_name && (
                          <div className="flex items-center gap-3">
                            <Users className="h-4 w-4 text-muted-foreground ml-2" />
                            <span className="text-sm">Visiting: {returningData.last_host_name}</span>
                          </div>
                        )}
                        {returningData.last_visit_at && (
                          <div className="flex items-center gap-3">
                            <Clock className="h-4 w-4 text-muted-foreground ml-2" />
                            <span className="text-sm text-muted-foreground">
                              Last visit: {new Date(returningData.last_visit_at).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-3">
                        <Button
                          onClick={handleQuickCheckIn}
                          className="flex-1 min-h-[52px] text-base bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                          disabled={isCheckingIn}
                        >
                          {isCheckingIn ? (
                            <><Sparkles className="h-5 w-5 mr-2 animate-spin" /> Checking in...</>
                          ) : (
                            <><CheckCircle className="h-5 w-5 mr-2" /> Check In Now</>
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => navigate('/kiosk/visitor')}
                          className="min-h-[52px]"
                          disabled={isCheckingIn}
                        >
                          Update Info
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>

        {/* Footer */}
        <footer className="p-4 border-t bg-background/50 backdrop-blur-sm">
          <div className="container mx-auto max-w-4xl flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3 w-3" />
              <span>WorkCentral</span>
            </div>
            <Button variant="link" size="sm" className="text-xs text-muted-foreground h-auto p-0">
              <HelpCircle className="h-3 w-3 mr-1" /> Need help? Ask at reception
            </Button>
          </div>
        </footer>
      </div>
    </KioskErrorBoundary>
  );
};

export default KioskHome;
