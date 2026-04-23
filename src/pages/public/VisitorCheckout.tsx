import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  LogOut, 
  Search, 
  Clock, 
  User, 
  Building, 
  CheckCircle, 
  AlertCircle,
  ArrowLeft,
  Star,
  QrCode
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useKioskWorkspaceId } from '@/hooks/useKioskWorkspace';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode';
import EnhancedServiceFeedback from '@/components/feedback/enhanced/EnhancedServiceFeedback';
import { UniversalQRScanner, QRCodeFormat } from '@/components/visitor/UniversalQRScanner';
import { kioskAnalytics } from '@/lib/kioskAnalytics';

interface VisitorRecord {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  company: string;
  visitor_type: string;
  purpose_of_visit: string;
  check_in_time: string;
  visitor_token: string;
  status: string;
  workspace_id: string;
  // SECURITY: host_email intentionally omitted from kiosk checkout
  host_name?: string;
}

const mapPurposeToServiceType = (purpose: string): string => {
  const purposeLower = purpose?.toLowerCase() || '';
  if (purposeLower.includes('meeting')) return 'meeting_rooms';
  if (purposeLower.includes('training') || purposeLower.includes('workshop')) return 'training_services';
  if (purposeLower.includes('private') || purposeLower.includes('office')) return 'private_office';
  if (purposeLower.includes('tour') || purposeLower.includes('coworking')) return 'workspace_booking';
  if (purposeLower.includes('event')) return 'shared_spaces';
  return 'workspace_booking';
};

const VisitorCheckout: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const workspaceId = useKioskWorkspaceId();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVisitor, setSelectedVisitor] = useState<VisitorRecord | null>(null);
  const [visitors, setVisitors] = useState<VisitorRecord[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [checkoutMethod, setCheckoutMethod] = useState<'manual_search' | 'qr_scan'>('manual_search');
  
  // Feedback integration state
  const [showFeedbackPrompt, setShowFeedbackPrompt] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackQrCode, setFeedbackQrCode] = useState<string>('');
  const [feedbackData, setFeedbackData] = useState<{
    visitorId: string;
    locationId: string;
    service: string;
    visitorName: string;
    visitorEmail: string;
  } | null>(null);

  // Update time every second
  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-redirect after checkout (extended to 10 seconds for feedback)
  React.useEffect(() => {
    if (checkoutSuccess && feedbackSubmitted) {
      const timer = setTimeout(() => {
        setCheckoutSuccess(false);
        setSelectedVisitor(null);
        setVisitors([]);
        setSearchTerm('');
        setShowFeedbackPrompt(false);
        setShowFeedbackForm(false);
        setFeedbackSubmitted(false);
        setFeedbackData(null);
        navigate('/kiosk');
      }, 10000);
      
      return () => clearTimeout(timer);
    }
  }, [checkoutSuccess, feedbackSubmitted]);

  const handleQRScan = async (result: QRCodeFormat) => {
    setShowQRScanner(false);
    
    if (result.type !== 'visitor_checkout' && result.type !== 'visitor_checkin') {
      toast({
        title: "Invalid QR Code",
        description: "Please scan a valid visitor badge QR code",
        variant: "destructive"
      });
      return;
    }
    
    const visitorId = result.type === 'visitor_checkout' 
      ? result.data.visitorId 
      : result.data.visitorProfileId;
    
    if (!visitorId) {
      toast({
        title: "Invalid QR Code",
        description: "QR code does not contain visitor information",
        variant: "destructive"
      });
      return;
    }
    
    setIsSearching(true);
    setCheckoutMethod('qr_scan');
    
    try {
      // Track QR scan analytics
      await kioskAnalytics.qrScan('checkout', workspaceId);

      const { data, error } = await supabase
        .from('reception_visitors')
        .select('id, first_name, last_name, email, company, visitor_type, purpose_of_visit, check_in_time, visitor_token, status, workspace_id, host_name')
        .eq('id', visitorId)
        .eq('status', 'checked_in')
        .eq('workspace_id', workspaceId)
        .single();
      
      if (error || !data) {
        toast({
          title: "Visitor Not Found",
          description: "No active check-in found for this badge. Please contact reception.",
          variant: "destructive"
        });
        return;
      }
      
      setSelectedVisitor(data);
      
      toast({
        title: "Badge Scanned",
        description: `Found ${data.first_name} ${data.last_name}'s active visit`,
      });
      
    } catch (error) {
      console.error('QR scan error:', error);
      toast({
        title: "Scan Failed",
        description: "Could not process the QR code. Please try manual search.",
        variant: "destructive"
      });
    } finally {
      setIsSearching(false);
    }
  };

  const searchVisitors = async () => {
    if (!searchTerm.trim()) {
      toast({
        title: "Search Required",
        description: "Please enter your name, email, or phone number",
        variant: "destructive"
      });
      return;
    }

    setIsSearching(true);
    setCheckoutMethod('manual_search');
    
    try {
      const { data, error } = await supabase
        .from('reception_visitors')
        .select('id, first_name, last_name, email, company, visitor_type, purpose_of_visit, check_in_time, visitor_token, status, workspace_id, host_name')
        .eq('status', 'checked_in')
        .eq('workspace_id', workspaceId)
        .or(`first_name.ilike.%${searchTerm}%,last_name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%,phone.ilike.%${searchTerm}%,visitor_token.ilike.%${searchTerm}%`);

      if (error) throw error;

      setVisitors(data || []);
      
      if (!data || data.length === 0) {
        toast({
          title: "No Active Visit Found",
          description: "No active check-in found for the search term. Please check your details or contact reception.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Search error:', error);
      toast({
        title: "Search Failed",
        description: "Could not search for your visit. Please try again or contact reception.",
        variant: "destructive"
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleCheckout = async (visitor: VisitorRecord) => {
    setIsCheckingOut(true);
    try {
      const checkoutTime = new Date().toISOString();

      const { error } = await supabase
        .from('reception_visitors')
        .update({
          status: 'checked_out',
          check_out_time: checkoutTime
        })
        .eq('id', visitor.id);

      if (error) throw error;

      // Also update any active badges
      await supabase
        .from('visitor_badges')
        .update({
          is_active: false,
          valid_until: checkoutTime
        })
        .eq('visitor_id', visitor.id)
        .eq('is_active', true);

      // Prepare feedback data
      const service = mapPurposeToServiceType(visitor.purpose_of_visit);
      const feedbackUrl = `${window.location.origin}/feedback?service=${service}&locationId=${visitor.workspace_id}&stage=post_service&visitorId=${visitor.id}`;
      
      setFeedbackData({
        visitorId: visitor.id,
        locationId: visitor.workspace_id,
        service,
        visitorName: `${visitor.first_name} ${visitor.last_name}`,
        visitorEmail: visitor.email
      });

      // Generate feedback QR code
      const qrCodeDataUrl = await QRCode.toDataURL(feedbackUrl, {
        width: 140,
        margin: 2,
      });
      setFeedbackQrCode(qrCodeDataUrl);

      // SECURITY: Host notifications are handled server-side via canonical_system_outbox.
      // The kiosk must NOT query profiles table or access host contact details directly.

      // Track checkout analytics
      const checkInTime = new Date(visitor.check_in_time);
      const duration = Math.floor((Date.now() - checkInTime.getTime()) / (1000 * 60));
      
      await kioskAnalytics.checkInComplete({
        visitorType: visitor.visitor_type,
        hasPhoto: false,
        duration,
        workspaceId: visitor.workspace_id
      });

      setCheckoutSuccess(true);
      setShowFeedbackPrompt(true);
      toast({
        title: "Checkout Successful",
        description: `Thank you for visiting! Safe travels, ${visitor.first_name}.`,
      });

    } catch (error) {
      console.error('Checkout error:', error);
      toast({
        title: "Checkout Failed",
        description: "Could not complete checkout. Please contact reception for assistance.",
        variant: "destructive"
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  const formatDuration = (checkInTime: string) => {
    const duration = Date.now() - new Date(checkInTime).getTime();
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  if (checkoutSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
        <Helmet>
          <title>Checkout Successful | WorkCentral Kiosk</title>
        </Helmet>
        
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-2xl w-full space-y-6"
        >
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
              
              <h2 className="text-2xl font-bold mb-2">Checkout Complete!</h2>
              <p className="text-muted-foreground mb-4">
                Thank you for visiting. Have a great day!
              </p>
              
              <div className="bg-green-50 p-4 rounded-lg border border-green-200 mb-4">
                <p className="text-sm text-green-800">
                  Your visit has been recorded and you have been successfully checked out.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Feedback Prompt */}
          {showFeedbackPrompt && !feedbackSubmitted && feedbackData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold mb-2 flex items-center justify-center gap-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    Quick Feedback (Optional)
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 text-center">
                    How was your visit? Takes just 30 seconds
                  </p>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="text-center">
                      {feedbackQrCode && (
                        <img 
                          src={feedbackQrCode} 
                          alt="Feedback QR Code"
                          className="mx-auto bg-white p-3 rounded-lg shadow-md"
                        />
                      )}
                      <p className="text-xs mt-2 text-muted-foreground">
                        📱 Scan to rate on your phone
                      </p>
                    </div>
                    <div className="flex flex-col justify-center space-y-3">
                      <Button 
                        onClick={() => setShowFeedbackForm(true)}
                        className="w-full"
                      >
                        Rate Now
                      </Button>
                      <Button 
                        variant="ghost" 
                        onClick={() => setFeedbackSubmitted(true)}
                        className="w-full"
                      >
                        Skip (Email me later)
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Inline Feedback Form */}
          {showFeedbackForm && feedbackData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <EnhancedServiceFeedback
                prefilledData={{
                  locationId: feedbackData.locationId,
                  serviceType: feedbackData.service,
                  feedbackStage: 'post_service',
                  personType: 'visitor',
                  contactEmail: feedbackData.visitorEmail,
                  contactName: feedbackData.visitorName
                }}
                onComplete={() => {
                  setFeedbackSubmitted(true);
                  setShowFeedbackForm(false);
                  toast({
                    title: "Thank You!",
                    description: "Your feedback helps us improve."
                  });
                }}
                embedded={true}
              />
            </motion.div>
          )}

          {feedbackSubmitted && (
            <p className="text-xs text-muted-foreground text-center">
              Redirecting to main screen in a few seconds...
            </p>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <Helmet>
        <title>Visitor Checkout | WorkCentral Kiosk</title>
        <meta name="description" content="Self-service visitor checkout for WorkCentral facilities" />
      </Helmet>

      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <LogOut className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Visitor Checkout</h1>
                <p className="text-sm text-muted-foreground">Check out from your visit</p>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-lg font-mono font-bold">
                {currentTime.toLocaleTimeString()}
              </div>
              <div className="text-sm text-muted-foreground">
                {currentTime.toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <AnimatePresence mode="wait">
          {!selectedVisitor ? (
            <motion.div
              key="search"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Search Card */}
              <Card className="mx-auto max-w-2xl">
                <CardHeader>
                  <CardTitle className="text-center flex items-center justify-center gap-2">
                    <Search className="h-5 w-5" />
                    Find Your Visit
                  </CardTitle>
                  <p className="text-center text-muted-foreground">
                    Enter your name, email, phone number, or visitor ID to find your active visit
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter your name, email, phone, or visitor ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && searchVisitors()}
                      className="text-lg py-6"
                    />
                    <Button 
                      onClick={searchVisitors}
                      disabled={isSearching}
                      size="lg"
                      className="px-8"
                    >
                      {isSearching ? (
                        <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                    </Button>
                    <Button 
                      onClick={() => setShowQRScanner(true)}
                      disabled={isSearching}
                      size="lg"
                      variant="outline"
                      className="px-8"
                      title="Scan visitor badge"
                    >
                      <QrCode className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <p className="text-sm text-muted-foreground text-center">
                    Search manually or scan your visitor badge QR code
                  </p>
                  
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div className="text-sm text-blue-800">
                        <strong>Need help?</strong> Contact reception if you cannot find your visit record.
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* QR Scanner Modal */}
              {showQRScanner && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                  onClick={() => setShowQRScanner(false)}
                >
                  <div onClick={(e) => e.stopPropagation()}>
                    <UniversalQRScanner
                      onScan={handleQRScan}
                      onClose={() => setShowQRScanner(false)}
                    />
                  </div>
                </motion.div>
              )}

              {/* Search Results */}
              {visitors.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <h3 className="text-lg font-semibold text-center">Active Visits Found</h3>
                  <div className="grid gap-4 max-w-2xl mx-auto">
                    {visitors.map((visitor) => (
                      <Card 
                        key={visitor.id} 
                        className="cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => setSelectedVisitor(visitor)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold">
                                  {visitor.first_name} {visitor.last_name}
                                </h4>
                                <Badge variant="outline">{visitor.visitor_type}</Badge>
                              </div>
                              <div className="space-y-1 text-sm text-muted-foreground">
                                <div className="flex items-center gap-2">
                                  <Building className="h-3 w-3" />
                                  {visitor.company || 'No company'}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock className="h-3 w-3" />
                                  Checked in {formatDuration(visitor.check_in_time)} ago
                                </div>
                              </div>
                            </div>
                            <Button variant="outline" size="sm">
                              Select
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              {/* Confirm Checkout */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-center">Confirm Checkout</CardTitle>
                  <p className="text-center text-muted-foreground">
                    Please confirm this is your visit record
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-gray-50 p-6 rounded-lg space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">
                          {selectedVisitor.first_name} {selectedVisitor.last_name}
                        </h3>
                        <p className="text-muted-foreground">{selectedVisitor.email}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-medium">Company</p>
                        <p className="text-muted-foreground">{selectedVisitor.company || 'No company'}</p>
                      </div>
                      <div>
                        <p className="font-medium">Visit Type</p>
                        <p className="text-muted-foreground capitalize">{selectedVisitor.visitor_type}</p>
                      </div>
                      <div>
                        <p className="font-medium">Purpose</p>
                        <p className="text-muted-foreground">{selectedVisitor.purpose_of_visit}</p>
                      </div>
                      <div>
                        <p className="font-medium">Duration</p>
                        <p className="text-muted-foreground">{formatDuration(selectedVisitor.check_in_time)}</p>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-800">
                        <strong>Check-in time:</strong> {new Date(selectedVisitor.check_in_time).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex gap-3">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setSelectedVisitor(null)}
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back to Search
                    </Button>
                    <Button 
                      className="flex-1"
                      onClick={() => handleCheckout(selectedVisitor)}
                      disabled={isCheckingOut}
                    >
                      {isCheckingOut ? (
                        <>
                          <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin mr-2" />
                          Checking Out...
                        </>
                      ) : (
                        <>
                          <LogOut className="h-4 w-4 mr-2" />
                          Complete Checkout
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default VisitorCheckout;