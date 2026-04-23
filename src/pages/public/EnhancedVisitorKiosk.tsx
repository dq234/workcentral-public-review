
import React, { useState, useEffect, useMemo } from 'react';
import { useSmartCheckIn } from '@/hooks/useSmartCheckIn';
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { KioskErrorBoundary } from '@/components/kiosk/KioskErrorBoundary';
import { 
  Building2, 
  User, 
  Mail, 
  Phone, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  MapPin,
  Users,
  Calendar,
  ArrowRight,
  Sparkles,
  Shield,
  LogOut,
  Star,
  QrCode,
  Scan,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { LocationSelector } from '@/components/reception/LocationSelector';
import { KioskCompanySelector } from '@/components/kiosk/KioskCompanySelector';
import { KioskHostSelector } from '@/components/kiosk/KioskHostSelector';
import { LocationStatsCard } from '@/components/reception/LocationStatsCard';
import { useKioskCheckIn } from '@/hooks/useKioskCheckIn';
import { PhotoCapture } from '@/components/visitor/PhotoCapture';
import { motion, AnimatePresence } from 'framer-motion';
import { useKioskWorkspaceId } from '@/hooks/useKioskWorkspace';
import { WorkspaceBanner } from '@/components/visitor/WorkspaceBanner';
import { FeedbackQRCode } from '@/components/visitor/FeedbackQRCode';
import { VisitorTypeSelector, type VisitorType } from '@/components/visitor/VisitorTypeSelector';
import { ExpressCheckIn } from '@/components/visitor/ExpressCheckIn';
import { useReturningVisitor } from '@/hooks/useReturningVisitor';
import { getLocationById, getAvailableLocations } from '@/data/locations';
import { QRScanner } from '@/components/visitor/QRScanner';
import { supabase } from '@/integrations/supabase/client';
import { validateVisitorForm } from '@/lib/kioskValidation';
import { NetworkStatusIndicator } from '@/components/kiosk/NetworkStatusIndicator';
import { compressImage } from '@/lib/imageCompression';
import { sanitizeInput } from '@/lib/inputSanitization';
import { SimpleCaptcha } from '@/components/kiosk/SimpleCaptcha';
import { useKioskMonitoring } from '@/hooks/useKioskMonitoring';
import { useBadgeGenerator } from '@/hooks/useBadgeGenerator';
import { KioskConsentStep, type ConsentResult } from '@/components/kiosk/KioskConsentStep';
import { KioskLeadCapture, type InterestType } from '@/components/kiosk/KioskLeadCapture';
import { VisitorExpressCheckIn, type ExpressProfile } from '@/components/kiosk/VisitorExpressCheckIn';
import { BadgeDisplay } from '@/components/visitor/BadgeDisplay';
import type { VisitorBadgeRecord } from '@/hooks/useBadgeGenerator';
import { InactivityWarningDialog } from '@/components/kiosk/InactivityWarningDialog';
import { useKioskProgressPersistence } from '@/hooks/useKioskProgressPersistence';
import { useKioskEventTracking } from '@/hooks/useKioskEventTracking';
import { kioskAnalytics, KIOSK_ERROR_CODES, type KioskErrorCode } from '@/lib/kioskAnalytics';

const mapPurposeToServiceType = (purpose: string): string => {
  const purposeLower = purpose?.toLowerCase() || '';
  if (purposeLower.includes('meeting')) return 'meeting_rooms';
  if (purposeLower.includes('training') || purposeLower.includes('workshop')) return 'training_services';
  if (purposeLower.includes('private') || purposeLower.includes('office')) return 'private_office';
  if (purposeLower.includes('tour') || purposeLower.includes('coworking')) return 'workspace_booking';
  if (purposeLower.includes('event')) return 'shared_spaces';
  return 'workspace_booking';
};

interface VisitorFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  visitorType: 'business' | 'interview' | 'delivery' | 'service_provider' | 'vip' | 'other';
  purposeOfVisit: string;
  locationId: string;
  workspaceId: string;
  hostName: string;
  hostId: string;
  photo?: Blob;
  photoUrl?: string;
  visitorId?: string;
  consentAccepted?: boolean;
  consentDocumentHash?: string;
  consentDocumentName?: string;
  tourInterest?: boolean;
  interestType?: InterestType;
  expressProfileId?: string;
}

interface EnhancedVisitorKioskProps {
  workspaceId: string;
  terminalConfig?: {
    id: string;
    terminalName: string;
    branding?: {
      logoUrl?: string;
      primaryColor?: string;
      welcomeMessage?: string;
    };
  };
}

const EnhancedVisitorKiosk: React.FC<EnhancedVisitorKioskProps> = ({ workspaceId, terminalConfig }) => {
  const { toast } = useToast();
  const { checkIn: kioskCheckIn, isCheckingIn } = useKioskCheckIn();
  const { smartCheckInAsync } = useSmartCheckIn();
  const { 
    trackStep, 
    trackCompletion, 
    trackError,
    showInactivityWarning,
    dismissInactivityWarning
  } = useKioskMonitoring({ workspaceId });
  
  // Kiosk event tracking for analytics
  const {
    trackSessionStart,
    trackStepViewed,
    trackStepCompleted,
    trackCheckInAttempt,
    trackCheckInSuccess,
    trackCheckInFailed,
    trackError: trackEventError,
    trackAbandonment,
    trackPhotoCapture,
    trackQRScan,
    trackExpressCheckIn,
    flushEvents
  } = useKioskEventTracking(workspaceId);
  
  const { 
    saveProgress, 
    restoreProgress, 
    clearProgress, 
    hasStoredProgress,
    hasRestoredData 
  } = useKioskProgressPersistence();
  
  const [currentTime, setCurrentTime] = useState(new Date());
  // Start at step 1 (location selection) if no location is auto-selected, otherwise step 2
  const [step, setStep] = useState(0); // Start at 0 for visitor type selection
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showExpressCheckIn, setShowExpressCheckIn] = useState(false);
  const [emailForCheck, setEmailForCheck] = useState('');
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showLeadCapture, setShowLeadCapture] = useState(false);
  const [expressMode, setExpressMode] = useState(false); // Returning visitor skips steps
  const [qrScanResult, setQrScanResult] = useState<Record<string, unknown> | null>(null);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [generatedBadge, setGeneratedBadge] = useState<VisitorBadgeRecord | null>(null);
  const [sessionStartTime] = useState<number>(Date.now()); // Track session duration for analytics
  const { generateBadge, isGenerating } = useBadgeGenerator();
  
  // Safety gate state - blocks kiosk if misconfigured
  const [kioskBlocked, setKioskBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState<string>('');
  const [blockErrorCode, setBlockErrorCode] = useState<KioskErrorCode | null>(null);
  const [isValidating, setIsValidating] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  
  // Get default location once
  const defaultLocationId = React.useMemo(() => {
    const locations = getAvailableLocations();
    const availableLocations = locations.filter(loc => loc.status === 'available' && loc.workspaceLocationId);
    return availableLocations.length > 0 ? availableLocations[0].workspaceLocationId : '550e8400-e29b-41d4-a716-446655440001';
  }, []);

  const [formData, setFormData] = useState<VisitorFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    visitorType: 'business',
    purposeOfVisit: '',
    locationId: defaultLocationId, // Auto-select first available location
    workspaceId: workspaceId || '',
    hostName: '',
    hostId: '',
    photo: undefined,
    photoUrl: undefined,
    consentAccepted: false,
    consentDocumentHash: undefined,
    consentDocumentName: undefined,
    tourInterest: false,
    interestType: undefined,
    expressProfileId: undefined,
  });

  const [showCustomHostInput, setShowCustomHostInput] = useState(false);

  // Check for returning visitor when email is entered
  const { isReturningVisitor, lastVisitData, visitCount, isLoading: checkingReturning } = useReturningVisitor(emailForCheck);

  // SAFETY GATE: Preflight validation on mount
  // Validates workspace configuration before allowing kiosk to function
  // CRITICAL: Always log kiosk_session_start FIRST to ensure funnel is measurable
  // HARDENED: Handles WORKSPACE_UNRESOLVED and AMBIGUOUS_WORKSPACE errors gracefully
  useEffect(() => {
    const validateKioskConfiguration = async () => {
      setIsValidating(true);
      setBlockErrorCode(null);
      
      // Step 1: Always reset session and log session start IMMEDIATELY
      // This ensures every kiosk page load is tracked, even if validation fails
      kioskAnalytics.resetSession();
      const sessionId = kioskAnalytics.getSessionId();
      
      // Check if workspaceId is provided
      if (!workspaceId) {
        setKioskBlocked(true);
        setBlockReason('We can\'t complete check-in right now due to a configuration issue.');
        setBlockErrorCode(KIOSK_ERROR_CODES.WORKSPACE_UNRESOLVED);
        setIsValidating(false);
        
        // Log error via telemetry (session start with error)
        await kioskAnalytics.error(
          new Error('Kiosk blocked: No workspace configured'),
          { reason: 'missing_workspace_id', error_code: 'KIOSK_CFG_01' },
          workspaceId || 'unknown'
        );
        return;
      }

      // Step 2: Log session start BEFORE validation (ensures funnel tracking)
      // This guarantees kiosk_session_start is always recorded when workspace exists
      // If workspace resolution fails, the edge function logs kiosk_error instead
      const sessionStartResult = await kioskAnalytics.sessionStart(workspaceId, defaultLocationId);
      
      // Check for workspace resolution errors from session start
      if (!sessionStartResult.ok) {
        const code = sessionStartResult.code;
        
        // Handle structured error codes
        if (code === KIOSK_ERROR_CODES.WORKSPACE_UNRESOLVED || 
            code === KIOSK_ERROR_CODES.AMBIGUOUS_WORKSPACE ||
            code === KIOSK_ERROR_CODES.WORKSPACE_UNRESOLVED_NO_FALLBACK) {
          console.error('Kiosk blocked: Workspace resolution failed', { code, error: sessionStartResult.error });
          setKioskBlocked(true);
          setBlockReason('We can\'t complete check-in right now due to a configuration issue.');
          setBlockErrorCode(code);
          setIsValidating(false);
          return;
        }
        
        // Non-blocking warning for other errors (telemetry failure shouldn't block UI)
        console.warn('Session start telemetry failed (non-blocking):', sessionStartResult.error);
      }

      try {
        // Step 3: Validate workspace and location configuration via edge function
        const validation = await kioskAnalytics.validateConfiguration(
          workspaceId,
          defaultLocationId
        );

        // Check for workspace resolution errors
        if (validation.code === KIOSK_ERROR_CODES.WORKSPACE_UNRESOLVED ||
            validation.code === KIOSK_ERROR_CODES.AMBIGUOUS_WORKSPACE ||
            validation.code === KIOSK_ERROR_CODES.WORKSPACE_UNRESOLVED_NO_FALLBACK) {
          setKioskBlocked(true);
          setBlockReason('We can\'t complete check-in right now due to a configuration issue.');
          setBlockErrorCode(validation.code);
          setIsValidating(false);
          return;
        }

        if (!validation.valid || !validation.workspaceValid) {
          setKioskBlocked(true);
          setBlockReason('We can\'t complete check-in right now due to a configuration issue.');
          setBlockErrorCode(validation.code || null);
          
          // Log the error with step info
          await kioskAnalytics.error(
            new Error(`Kiosk blocked: ${validation.error || 'Invalid workspace'}`),
            { 
              reason: 'validation_failed',
              workspace_valid: validation.workspaceValid,
              location_resolved: validation.locationResolved,
              error_code: 'KIOSK_CFG_02'
            },
            workspaceId
          );
        } else {
          // Configuration is valid - unblock kiosk
          setKioskBlocked(false);
          setBlockReason('');
          setBlockErrorCode(null);
          
          // Log step complete: workspace validated
          await kioskAnalytics.stepComplete(0, { 
            step_name: 'workspace_validated',
            location_resolved: validation.locationResolved,
            resolved_location_id: validation.locationId
          }, workspaceId, defaultLocationId);
        }
      } catch (err) {
        console.error('Kiosk validation error:', err);
        setKioskBlocked(true);
        setBlockReason('Unable to connect to server. Please check your connection.');
        setBlockErrorCode(null);
        
        await kioskAnalytics.error(
          err instanceof Error ? err : new Error('Validation exception'),
          { reason: 'validation_exception', error_code: 'KIOSK_CFG_03' },
          workspaceId
        );
      } finally {
        setIsValidating(false);
      }
    };

    validateKioskConfiguration();
  }, [workspaceId, defaultLocationId, retryCount]);

  // Restore progress from localStorage on mount and track session start (run once only)
  useEffect(() => {
    // Track kiosk session start via legacy tracker
    trackSessionStart();
    
    const restored = restoreProgress();
    if (restored) {
      setFormData(prev => ({
        ...prev,
        firstName: restored.firstName || '',
        lastName: restored.lastName || '',
        email: restored.email || '',
        phone: restored.phone || '',
        company: restored.company || '',
        visitorType: restored.visitorType || 'business',
        purposeOfVisit: restored.purposeOfVisit || '',
        locationId: restored.locationId || '',
        workspaceId: restored.workspaceId || '',
        hostName: restored.hostName || '',
        hostId: restored.hostId || '',
      }));
      setStep(restored.step || 0);
      
      toast({
        title: "Progress Restored",
        description: "We've restored your previous session. Continue where you left off!",
      });
    }
    
    // Mark as initialized after processing
    setIsInitialized(true);
    
    // Flush events on page unload
    return () => {
      flushEvents();
    };
  }, []); // Empty dependency array - run only on mount

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-detect returning visitor when email is entered
  useEffect(() => {
    if (formData.email && formData.email.includes('@') && formData.email.length > 5) {
      const timer = setTimeout(() => {
        setEmailForCheck(formData.email);
      }, 800); // Debounce
      return () => clearTimeout(timer);
    }
  }, [formData.email]);

  // Show express check-in when returning visitor detected
  useEffect(() => {
    if (isReturningVisitor && lastVisitData && !showExpressCheckIn) {
      setShowExpressCheckIn(true);
    }
  }, [isReturningVisitor, lastVisitData]);

  const handleInputChange = (field: keyof VisitorFormData, value: string | boolean | undefined) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Express check-in handlers
  const handleExpressFound = (profile: ExpressProfile, phone: string) => {
    setFormData(prev => ({
      ...prev,
      firstName: profile.first_name || prev.firstName,
      lastName: profile.last_name || prev.lastName,
      company: profile.company || prev.company,
      phone: phone || prev.phone,
      expressProfileId: profile.profile_id,
    }));
    trackExpressCheckIn(profile.profile_id);
    setStep(4); // Skip to purpose/host step
  };

  const handleNewVisitor = () => {
    // No-op: user continues normal flow
  };

  // Consent step handler
  const handleConsentAccepted = (result: ConsentResult) => {
    setFormData(prev => ({
      ...prev,
      consentAccepted: true,
      consentDocumentHash: result.documentHash,
      consentDocumentName: result.documentName,
    }));
    // Proceed to submit
    handleSubmit(new Event('submit') as unknown as React.FormEvent);
  };

  // Auto-save progress when form data or step changes (with stable dependencies)
  useEffect(() => {
    // Don't save if not initialized, in success state, if we haven't started, or if no meaningful data
    if (!isInitialized || isSuccess || step <= 0 || (!formData.firstName && !formData.email)) return;
    
    // Debounce the save to prevent excessive saves
    const timer = setTimeout(() => {
      saveProgress({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        visitorType: formData.visitorType,
        purposeOfVisit: formData.purposeOfVisit,
        locationId: formData.locationId,
        workspaceId: formData.workspaceId,
        hostName: formData.hostName,
        hostId: formData.hostId,
        step,
        timestamp: Date.now()
      });
    }, 2000); // Increased debounce to 2 seconds

    return () => clearTimeout(timer);
  }, [
    isInitialized,
    formData.firstName,
    formData.lastName, 
    formData.email,
    formData.phone,
    formData.company,
    formData.visitorType,
    formData.purposeOfVisit,
    formData.locationId,
    formData.workspaceId,
    formData.hostName,
    formData.hostId,
    step,
    isSuccess,
    saveProgress
  ]);

  const handleVisitorTypeSelect = (type: VisitorType) => {
    handleInputChange('visitorType', type);
    trackStepCompleted(0, 'visitor_type', { visitor_type: type });
    setStep(1); // Move to location selection
    trackStepViewed(1, 'location_selection');
  };

  const handleLocationChange = (locationId: string) => {
    handleInputChange('locationId', locationId);
    if (locationId && step === 1) {
      trackStepCompleted(1, 'location_selection', { location_id: locationId });
      setStep(2);
      trackStepViewed(2, 'company_selection');
    }
  };

  const handleCompanyChange = (workspaceId: string) => {
    handleInputChange('workspaceId', workspaceId);
    handleInputChange('hostId', '');
    handleInputChange('hostName', '');
    setShowCustomHostInput(false);
    if (workspaceId && step === 2) {
      trackStepCompleted(2, 'company_selection', { company_workspace_id: workspaceId });
      setStep(3);
      trackStepViewed(3, 'host_selection');
    }
  };

  const handleHostChange = (hostId: string) => {
    handleInputChange('hostId', hostId);
    setShowCustomHostInput(hostId === 'custom');
    if (hostId && step === 3) {
      trackStepCompleted(3, 'host_selection', { host_id: hostId });
      setStep(4);
      trackStepViewed(4, 'visitor_details');
    }
  };

  const handlePhotoCapture = (photoBlob: Blob, photoUrl: string) => {
    setFormData(prev => ({
      ...prev,
      photo: photoBlob,
      photoUrl: photoUrl
    }));
  };

  const handlePhotoClear = () => {
    setFormData(prev => ({
      ...prev,
      photo: undefined,
      photoUrl: undefined
    }));
  };

  const handleHostNameChange = (hostName: string) => {
    handleInputChange('hostName', hostName);
  };

  const handleQRScan = async (decodedText: string) => {
    try {
      // Type 1: Pre-registration QR (existing logic)
      if (decodedText.includes('qr=')) {
        const urlParams = new URLSearchParams(decodedText.split('?')[1]);
        const qrPayload = urlParams.get('qr');
        
        if (qrPayload) {
          const decoded = JSON.parse(atob(qrPayload));
          
          // Fetch pre-registration details
          const { data: prereg, error } = await supabase
            .from('reception_visitors')
            .select('*')
            .eq('id', decoded.preregId)
            .single();

          if (error) throw error;

          if (prereg) {
            // Auto-fill form with pre-registration data
            setFormData({
              ...formData,
              firstName: prereg.first_name,
              lastName: prereg.last_name,
              email: prereg.email || decoded.email,
              company: prereg.company || '',
              phone: prereg.phone || '',
              locationId: ((prereg as Record<string, unknown>)['location_context'] as Record<string, string> | undefined)?.locationName || '',
              visitorType: (prereg.visitor_type || 'business') as VisitorFormData['visitorType'],
              purposeOfVisit: prereg.purpose_of_visit || '',
              hostName: prereg.host_name || '',
            });

            setQrScanResult(prereg);
            setShowQRScanner(false);
            setStep(4);

            toast({
              title: "Pre-Registration Loaded",
              description: "Your details have been pre-filled. Please confirm and check in."
            });
          }
        }
      }
      
      // Type 2: Visitor Profile QR (NEW)
      else if (decodedText.startsWith('VISITOR:')) {
        const qrCode = decodedText.replace('VISITOR:', '');
        
        // Fetch visitor profile from database
        const { data: visitorProfile, error } = await supabase
          .from('visitor_profiles')
          .select('*')
          .eq('qr_code', qrCode)
          .maybeSingle();

        if (error || !visitorProfile) {
          throw new Error('Visitor profile not found');
        }

        // Auto-fill form with visitor profile data
        setFormData({
          ...formData,
          firstName: visitorProfile.first_name,
          lastName: visitorProfile.last_name,
          email: visitorProfile.email || '',
          phone: visitorProfile.phone_number || '',
          company: visitorProfile.company || '',
          visitorId: visitorProfile.id
        });

        setQrScanResult(visitorProfile);
        setShowQRScanner(false);
        
        // Show express check-in for returning visitor
        setShowExpressCheckIn(true);
        setEmailForCheck(visitorProfile.email || '');

        toast({
          title: "Welcome Back! 🎉",
          description: `${visitorProfile.first_name} ${visitorProfile.last_name}, your profile has been loaded.`,
        });
      }
      
      // Type 3: Invalid QR code
      else {
        throw new Error('Unrecognized QR code format');
      }
      
    } catch (error) {
      console.error('QR scan error:', error);
      toast({
        title: "Invalid QR Code",
        description: "Could not process the QR code. Please try manual check-in.",
        variant: "destructive"
      });
      setShowQRScanner(false);
    }
  };

  const handleExpressCheckIn = async () => {
    if (!lastVisitData || !workspaceId) return;

    try {
      const checkInResult = await smartCheckInAsync({
        first_name: lastVisitData.first_name,
        last_name: lastVisitData.last_name,
        email: lastVisitData.email,
        company: lastVisitData.company,
        visitor_type: lastVisitData.visitor_type,
        purpose_of_visit: formData.purposeOfVisit || 'Return visit',
        phone: lastVisitData.phone,
        host_name: lastVisitData.host_name || undefined,
        host_email: undefined,
        expected_duration: 60,
        workspace_id: workspaceId
      });

      // Generate badge for express check-in
      const visitorId = checkInResult?.reception_visitor_id || checkInResult?.id;
      if (visitorId) {
        const badge = await generateBadge(
          visitorId,
          workspaceId,
          {
            badgeType: 'temporary',
            accessAreas: ['lobby', 'common-area'],
            validityHours: 24
          }
        );
        
        if (badge) {
          setGeneratedBadge(badge);
          setFormData(prev => ({ 
            ...prev, 
            visitorId,
            firstName: lastVisitData.first_name,
            lastName: lastVisitData.last_name,
            company: lastVisitData.company
          }));
        }
      }

      setIsSuccess(true);
      
      // Clear saved progress after successful express check-in
      clearProgress();
      
      setTimeout(() => {
        resetForm();
        setIsSuccess(false);
        setStep(0);
        setGeneratedBadge(null);
      }, 25000);

    } catch (error) {
      console.error('Express check-in failed:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent, retryCount = 0) => {
    e.preventDefault();
    
    // Check CAPTCHA verification
    if (!captchaVerified) {
      toast({
        title: "Verification Required",
        description: "Please complete the verification step.",
        variant: "destructive"
      });
      return;
    }
    
    // Sanitize all inputs
    const sanitizedData = {
      firstName: sanitizeInput.name(formData.firstName),
      lastName: sanitizeInput.name(formData.lastName),
      email: sanitizeInput.email(formData.email),
      phone: sanitizeInput.phone(formData.phone || ''),
      company: sanitizeInput.company(formData.company),
      visitorType: formData.visitorType,
      purposeOfVisit: sanitizeInput.textarea(formData.purposeOfVisit || 'Visit', 500),
      locationId: formData.locationId,
      workspaceId: workspaceId,
      hostName: sanitizeInput.name(formData.hostName || ''),
      hostId: formData.hostId !== 'custom' ? formData.hostId : undefined
    };
    
    // Validate form data with zod schema
    const validation = validateVisitorForm(sanitizedData);

    if (!validation.success) {
      const firstError = Object.values(validation.errors || {})[0];
      toast({
        title: "Validation Error",
        description: firstError || "Please check your information and try again.",
        variant: "destructive"
      });
      return;
    }

    if (!workspaceId) {
      toast({
        title: "Workspace Required",
        description: "No workspace selected. Please contact reception for assistance.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Compress photo if present
      let photoToUpload = formData.photo;
      if (photoToUpload) {
        try {
          photoToUpload = await compressImage(photoToUpload, 800, 800, 0.8);
        } catch (compressionError) {
          console.warn('Photo compression failed, using original:', compressionError);
        }
      }

      // Track check-in attempt
      trackCheckInAttempt(sanitizedData);

      // Generate session ID for telemetry
      const sessionId = `kiosk_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Call secure edge function for kiosk check-in (bypasses RLS securely)
      const checkInResult = await kioskCheckIn({
        workspace_id: workspaceId,
        location_id: formData.locationId || '550e8400-e29b-41d4-a716-446655440001', // Default to Alaka Estate UUID
        first_name: sanitizedData.firstName,
        last_name: sanitizedData.lastName,
        email: sanitizedData.email || undefined,
        phone: sanitizedData.phone || undefined,
        company: sanitizedData.company || undefined,
        purpose_of_visit: sanitizedData.purposeOfVisit,
        visitor_type: sanitizedData.visitorType,
        host_name: sanitizedData.hostName || undefined,
        session_id: sessionId,
        duration_ms: Date.now() - (sessionStartTime || Date.now()),
        step_count: step + 1,
        consent_accepted: formData.consentAccepted ?? false,
        consent_document_hash: formData.consentDocumentHash,
        consent_document_name: formData.consentDocumentName,
        tour_interest: formData.tourInterest ?? false,
        interest_type: formData.interestType
      });

      // Check for edge function errors
      if (!checkInResult.ok) {
        console.error('❌ Kiosk check-in failed:', checkInResult.error || checkInResult.errors);
        trackCheckInFailed(checkInResult.error || 'Unknown error', step);
        
        toast({
          title: "Check-in Failed",
          description: checkInResult.error || checkInResult.errors?.join(', ') || "Please try again or contact reception.",
          variant: "destructive"
        });
        return;
      }

      // Extract visitor ID from edge function result
      const visitorId = checkInResult.visitor_id;
      
      // Track successful check-in
      if (visitorId) {
        trackCheckInSuccess(visitorId, sanitizedData.visitorType, !!formData.photo);
        // Show lead capture opt-in on the success screen
        setShowLeadCapture(true);
      }

      // Generate visitor badge with QR code
      if (visitorId) {
        console.log('Generating badge for visitor:', visitorId);
        const badge = await generateBadge(
          visitorId,
          workspaceId,
          {
            badgeType: 'temporary',
            accessAreas: ['lobby', 'common-area'],
            validityHours: 24
          }
        );
        
        if (badge) {
          console.log('Badge generated successfully:', badge);
          setGeneratedBadge(badge);
          setFormData(prev => ({ ...prev, visitorId }));
        }
      }

      setIsSuccess(true);
      
      // Clear saved progress after successful check-in
      clearProgress();
      
      // Track completion
      trackCompletion({
        visitorType: formData.visitorType,
        hasPhoto: !!formData.photo
      });
      
      // Auto reset after 5 seconds
      setTimeout(() => {
        resetForm();
        setIsSuccess(false);
        setStep(0);
        setCaptchaVerified(false);
      }, 25000);

    } catch (error: unknown) {
      console.error('Failed to create visitor:', error);
      const errorObj = error instanceof Error ? error : new Error(String(error));
      const errorMessage = errorObj.message || 'Unknown error';
      trackError(errorObj, { step, retryCount });
      trackCheckInFailed(errorMessage, step);
      
      // Network error detection and retry logic
      const isNetworkError = errorMessage.includes('fetch') || 
                            errorMessage.includes('network') ||
                            !navigator.onLine;
      
      if (isNetworkError && retryCount < 2) {
        toast({
          title: "Connection Issue",
          description: `Retrying... (${retryCount + 1}/2)`,
        });
        
        // Retry after 2 seconds
        setTimeout(() => {
          const syntheticEvent = { preventDefault: () => {} } as React.FormEvent;
          handleSubmit(syntheticEvent, retryCount + 1);
        }, 2000);
      } else {
        toast({
          title: "Check-in Failed",
          description: isNetworkError 
            ? "Network connection lost. Please check your connection and try again."
            : "There was an error processing your check-in. Please try again or contact reception.",
          variant: "destructive"
        });
      }
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      visitorType: 'business',
      purposeOfVisit: '',
      locationId: '',
      workspaceId: '',
      hostName: '',
      hostId: '',
      photo: undefined,
      photoUrl: undefined
    });
    setShowCustomHostInput(false);
    setShowExpressCheckIn(false);
    setEmailForCheck('');
    setStep(0);
    setIsSuccess(false);
    setGeneratedBadge(null);
    
    // Clear saved progress when resetting
    clearProgress();
  };

  const canProceedToStep = (stepNum: number) => {
    switch(stepNum) {
      case 2: return !!formData.locationId;
      case 3: return !!formData.workspaceId;
      case 4: return !!formData.hostId || showCustomHostInput;
      case 5: return !!(formData.firstName && (formData.email || formData.phone) && formData.purposeOfVisit);
      default: return true;
    }
  };

  const getStepProgress = () => {
    const totalSteps = 6; // 0: Type, 1: Location, 2: Company, 3: Host, 4: Details, 5: Policy
    return (step / totalSteps) * 100;
  };

  if (isSuccess) {
    return (
      <>
        <Helmet>
          <title>Check-in Successful | WorkCentral Kiosk</title>
          <meta name="description" content="Visitor check-in completed successfully" />
        </Helmet>
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center space-y-8 max-w-2xl"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, duration: 0.8, type: "spring" }}
              className="w-32 h-32 mx-auto bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center shadow-2xl"
            >
              <CheckCircle className="w-16 h-16 text-white" />
            </motion.div>
            
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="space-y-4"
            >
              <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Welcome to WorkCentral!
              </h1>
              <p className="text-xl text-muted-foreground">
                {formData.firstName}, your check-in was successful
              </p>
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                <p className="text-lg font-medium text-foreground mb-2">
                  Your host has been notified
                </p>
                <p className="text-muted-foreground">
                  Please have a seat and someone will be with you shortly
                </p>
              </div>
            </motion.div>

            {/* Lead Capture — tour opt-in */}
            {showLeadCapture && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
              >
                <KioskLeadCapture
                  visitorName={formData.firstName}
                  onOptIn={(interestType) => {
                    handleInputChange('tourInterest', true);
                    handleInputChange('interestType', interestType);
                    setShowLeadCapture(false);
                  }}
                  onDecline={() => setShowLeadCapture(false)}
                  autoDismissSeconds={20}
                />
              </motion.div>
            )}

            {/* Visitor Badge Display */}
            {generatedBadge && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
              >
                <BadgeDisplay
                  visitorData={{
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    company: formData.company,
                    photo: formData.photoUrl
                  }}
                  badgeData={generatedBadge}
                  locationName="WorkCentral"
                  onPrint={() => {
                    console.log('Printing badge...');
                  }}
                  onDownload={() => {
                    console.log('Downloading badge...');
                  }}
                />
              </motion.div>
            )}

            {/* Feedback QR Code Card */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.6 }}
              className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="bg-white p-3 rounded-lg shadow-md">
                    {formData.visitorId && formData.locationId && (
                      <FeedbackQRCode 
                        visitorId={formData.visitorId}
                        locationId={formData.locationId}
                        purposeOfVisit={formData.purposeOfVisit}
                      />
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    Share Your Feedback
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    After your visit, scan this QR code to rate your experience
                  </p>
                  <Badge className="mt-2" variant="secondary">
                    📧 We'll also email you a feedback link
                  </Badge>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1, duration: 0.6 }}
              className="text-sm text-muted-foreground"
            >
              Returning to main screen in a few moments...
            </motion.div>
          </motion.div>
        </div>
      </>
    );
  }

  // SAFETY GATE: Block kiosk if misconfigured
  if (isValidating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-lg text-muted-foreground">Initializing kiosk...</p>
        </div>
      </div>
    );
  }

  if (kioskBlocked) {
    // Map error codes to user-friendly display codes
    const getDisplayErrorCode = () => {
      if (blockErrorCode === KIOSK_ERROR_CODES.WORKSPACE_UNRESOLVED) return 'KIOSK_CFG_01';
      if (blockErrorCode === KIOSK_ERROR_CODES.AMBIGUOUS_WORKSPACE) return 'KIOSK_CFG_02';
      if (blockErrorCode === KIOSK_ERROR_CODES.WORKSPACE_UNRESOLVED_NO_FALLBACK) return 'KIOSK_CFG_03';
      if (blockErrorCode === KIOSK_ERROR_CODES.INVALID_WORKSPACE) return 'KIOSK_CFG_04';
      return 'KIOSK_CFG_01';
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 flex items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-md">
          <div className="w-24 h-24 mx-auto bg-amber-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-12 h-12 text-amber-600" />
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl font-bold text-foreground">Reception kiosk temporarily offline</h1>
            <p className="text-lg text-muted-foreground">
              {blockReason || "We can't complete check-in right now due to a configuration issue."}
            </p>
          </div>
          <div className="bg-white/80 rounded-xl p-5 border border-amber-200 space-y-3">
            <p className="text-base text-foreground font-medium">
              Please see the front desk / reception for assistance.
            </p>
            <p className="text-xs text-muted-foreground">
              Error code: {getDisplayErrorCode()} (share this with support)
            </p>
          </div>
          <Button 
            onClick={() => setRetryCount(c => c + 1)}
            className="gap-2"
            variant="outline"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Connection
          </Button>
        </div>
      </div>
    );
  }

  return (
    <KioskErrorBoundary onReset={resetForm}>
      <Helmet>
        <title>Visitor Kiosk | WorkCentral</title>
        <meta name="description" content="Modern visitor check-in experience at WorkCentral" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Helmet>
      
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50" role="main" aria-label="Visitor Check-in Kiosk">
        <NetworkStatusIndicator />
        <WorkspaceBanner workspaceId={workspaceId} />
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center space-x-3"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">WorkCentral</h1>
                  <p className="text-sm text-muted-foreground">Visitor Management</p>
                </div>
              </motion.div>
              
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">
                    {currentTime.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                  <p className="text-lg font-bold text-primary">
                    {currentTime.toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    className="flex items-center gap-2"
                    onClick={() => setShowQRScanner(!showQRScanner)}
                  >
                    {showQRScanner ? (
                      <>
                        <QrCode className="h-4 w-4" />
                        Hide Scanner
                      </>
                    ) : (
                      <>
                        <Scan className="h-4 w-4" />
                        Scan QR Code
                      </>
                    )}
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex items-center gap-2"
                    onClick={() => window.location.href = '/kiosk/checkout'}
                  >
                    <LogOut className="h-4 w-4" />
                    Check Out
                  </Button>
                  <Shield className="w-5 h-5 text-emerald-500" />
                  <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">
                    Secure
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white/60 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-2">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div 
                className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${getStepProgress()}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
            {step > 0 && (
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span className={step >= 1 ? "text-primary font-medium" : ""}>Location</span>
                <span className={step >= 2 ? "text-primary font-medium" : ""}>Company</span>
                <span className={step >= 3 ? "text-primary font-medium" : ""}>Host</span>
                <span className={step >= 4 ? "text-primary font-medium" : ""}>Details</span>
                <span className={step >= 5 ? "text-primary font-medium" : ""}>Policy</span>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* QR Scanner Mode */}
          {showQRScanner ? (
            <div className="max-w-2xl mx-auto">
              <QRScanner
                onScan={handleQRScan}
                onError={(error) => {
                  toast({
                    title: "Scanner Error",
                    description: error,
                    variant: "destructive"
                  });
                }}
                isActive={showQRScanner}
              />
              <div className="mt-4 text-center">
                <Button
                  variant="outline"
                  onClick={() => setShowQRScanner(false)}
                >
                  Cancel & Use Manual Check-In
                </Button>
              </div>
            </div>
          ) : showExpressCheckIn && lastVisitData ? (
            // Express Check-In Mode
            <ExpressCheckIn
              visitorData={lastVisitData}
              visitCount={visitCount}
              locationName={getLocationById(lastVisitData.location_id)?.name}
              onConfirm={handleExpressCheckIn}
              onCancel={() => setShowExpressCheckIn(false)}
              isSubmitting={isCheckingIn}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Form */}
              <div className="lg:col-span-2">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
                    <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-xl">
                      <CardTitle className="flex items-center space-x-3 text-xl">
                        <User className="h-6 w-6" />
                        <span>Visitor Check-In</span>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        >
                          <Sparkles className="h-5 w-5" />
                        </motion.div>
                      </CardTitle>
                    </CardHeader>
                    
                    <CardContent className="p-8">
                      <form onSubmit={handleSubmit} className="space-y-8">
                        <AnimatePresence mode="wait">
                          {/* Step 0: Visitor Type Selection */}
                          {/* Express lane: shown only on step 0, above visitor type */}
                        {step === 0 && !expressMode && (
                          <VisitorExpressCheckIn
                            workspaceId={workspaceId || ''}
                            onExpressFound={handleExpressFound}
                            onNewVisitor={handleNewVisitor}
                            className="mb-6"
                          />
                        )}

                        {step === 0 && (
                            <motion.div
                              key="visitor-type"
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                            >
                              <VisitorTypeSelector
                                onSelect={handleVisitorTypeSelect}
                                selectedType={formData.visitorType}
                              />
                            </motion.div>
                          )}
                        {/* Step 1: Location Selection */}
                        {step >= 1 && (
                          <motion.div
                            key="location"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-4"
                          >
                            <div className="flex items-center space-x-2 mb-4">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-bold text-blue-600">1</span>
                              </div>
                              <h3 className="text-lg font-semibold">Select Location</h3>
                            </div>
                            <LocationSelector
                              selectedLocationId={formData.locationId}
                              onLocationChange={handleLocationChange}
                            />
                          </motion.div>
                        )}

                        {/* Step 2: Company Selection */}
                        {step >= 2 && (
                          <motion.div
                            key="company"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-4"
                          >
                            <div className="flex items-center space-x-2 mb-4">
                              <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-bold text-indigo-600">2</span>
                              </div>
                              <h3 className="text-lg font-semibold">Select Company</h3>
                            </div>
                            <KioskCompanySelector
                              locationId={formData.locationId || null}
                              selectedCompanyId={formData.workspaceId}
                              onCompanyChange={handleCompanyChange}
                            />
                          </motion.div>
                        )}

                        {/* Step 3: Host Selection */}
                        {step >= 3 && (
                          <motion.div
                            key="host"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-4"
                          >
                            <div className="flex items-center space-x-2 mb-4">
                              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-bold text-purple-600">3</span>
                              </div>
                              <h3 className="text-lg font-semibold">Select Host</h3>
                            </div>
                            <KioskHostSelector
                              workspaceId={formData.workspaceId}
                              selectedHostId={formData.hostId}
                              onHostChange={handleHostChange}
                              onHostNameChange={handleHostNameChange}
                            />
                            
                            {/* Custom Host Input */}
                            {showCustomHostInput && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                className="space-y-2"
                              >
                                <Label htmlFor="customHost">Host Name (Manual Entry)</Label>
                                <Input
                                  id="customHost"
                                  value={formData.hostName}
                                  onChange={(e) => handleHostNameChange(e.target.value)}
                                  placeholder="Enter the name of who you're here to see"
                                  className="w-full"
                                />
                              </motion.div>
                            )}
                          </motion.div>
                        )}

                        {/* Step 4: Personal Details */}
                        {step >= 4 && (
                          <motion.div
                            key="details"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                          >
                            <div className="flex items-center space-x-2 mb-6">
                              <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-bold text-emerald-600">4</span>
                              </div>
                              <h3 className="text-lg font-semibold">Your Details</h3>
                            </div>

                            {/* Personal Information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                <Label htmlFor="firstName">First Name *</Label>
                                <Input
                                  id="firstName"
                                  value={formData.firstName}
                                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                                  placeholder="Your first name"
                                  required
                                  className="h-12"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="lastName">Last Name *</Label>
                                <Input
                                  id="lastName"
                                  value={formData.lastName}
                                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                                  placeholder="Your last name"
                                  required
                                  className="h-12"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                <Label htmlFor="email">Email Address *</Label>
                                <Input
                                  id="email"
                                  type="email"
                                  value={formData.email}
                                  onChange={(e) => handleInputChange('email', e.target.value)}
                                  placeholder="your.email@company.com"
                                  required
                                  className="h-12"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input
                                  id="phone"
                                  type="tel"
                                  value={formData.phone}
                                  onChange={(e) => handleInputChange('phone', e.target.value)}
                                  placeholder="+234 800 000 0000"
                                  className="h-12"
                                />
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="company">Your Company/Organization</Label>
                              <Input
                                id="company"
                                value={formData.company}
                                onChange={(e) => handleInputChange('company', e.target.value)}
                                placeholder="Your company name"
                                className="h-12"
                              />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                <Label htmlFor="visitorType">Visitor Type</Label>
                                <Select value={formData.visitorType} onValueChange={(value: string) => handleInputChange('visitorType', value)}>
                                  <SelectTrigger className="h-12" aria-label="Select visitor type">
                                    <SelectValue placeholder="Select visitor type" />
                                  </SelectTrigger>
                                  <SelectContent role="listbox">
                                    <SelectItem value="business">Business Meeting</SelectItem>
                                    <SelectItem value="interview">Interview</SelectItem>
                                    <SelectItem value="delivery">Delivery</SelectItem>
                                    <SelectItem value="service_provider">Service Provider</SelectItem>
                                    <SelectItem value="vip">VIP Guest</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="purpose">Purpose of Visit</Label>
                                <Textarea
                                  id="purpose"
                                  value={formData.purposeOfVisit}
                                  onChange={(e) => handleInputChange('purposeOfVisit', e.target.value)}
                                  placeholder="Brief description..."
                                  rows={3}
                                  className="resize-none"
                                />
                              </div>
                            </div>

                            {/* Photo Capture Section */}
                            <div className="pt-6 border-t">
                              <PhotoCapture
                                onPhotoCapture={handlePhotoCapture}
                                onClear={handlePhotoClear}
                                currentPhoto={formData.photoUrl}
                                disabled={isCheckingIn}
                              />
                            </div>

                            {/* CAPTCHA Verification */}
                            <div className="pt-6 border-t">
                              <SimpleCaptcha 
                                onVerify={setCaptchaVerified}
                                className="space-y-2"
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Action Buttons */}
                      <div className="flex space-x-4 pt-8 border-t">
                        {step === 5 && (
                          <KioskConsentStep
                            workspaceId={workspaceId || ''}
                            visitorName={`${formData.firstName} ${formData.lastName || ''}`.trim()}
                            onAccept={handleConsentAccepted}
                            onBack={() => setStep(4)}
                            className="px-2"
                          />
                        )}

                        {step < 5 ? (
                          <div className="flex space-x-4 w-full">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                const newStep = Math.max(0, step - 1);
                                setStep(newStep);
                                trackStep(newStep);
                              }}
                              disabled={step === 1}
                              className="h-12"
                            >
                              Previous
                            </Button>
                            <Button
                              type="button"
                              onClick={() => {
                                const newStep = Math.min(5, step + 1);
                                setStep(newStep);
                                trackStep(newStep, { 
                                  location: formData.locationId,
                                  workspace: formData.workspaceId,
                                  host: formData.hostId
                                });
                              }}
                              disabled={!canProceedToStep(step + 1) || step === 5}
                              className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                            >
                              <span>Continue</span>
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex space-x-4 w-full">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={resetForm}
                disabled={isCheckingIn}
                              className="h-12"
                            >
                              Start Over
                            </Button>
                            <Button
                              type="submit"
                              className="flex-1 h-12 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                              disabled={isCheckingIn || !captchaVerified}
                            >
                              {isCheckingIn ? (
                                <div className="flex items-center space-x-2">
                                  <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                                  <span>Checking In...</span>
                                </div>
                              ) : (
                                <div className="flex items-center space-x-2">
                                  <CheckCircle className="h-5 w-5" />
                                  <span>Complete Check-In</span>
                                </div>
                              )}
                            </Button>
                          </div>
                        )}
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Location Stats */}
              {formData.locationId && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <LocationStatsCard
                    locationId={formData.locationId}
                    locationName="Selected Location"
                  />
                </motion.div>
              )}

              {/* System Status */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="bg-white/90 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Clock className="h-5 w-5 text-primary" />
                      <span>System Status</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Connection</span>
                      <Badge className="bg-emerald-100 text-emerald-700">
                        Secure
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Multi-Client Mode</span>
                      <Badge className="bg-blue-100 text-blue-700">
                        Active
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Current Time</span>
                      <span className="text-sm font-medium">
                        {currentTime.toLocaleTimeString('en-US', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Quick Guide */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="bg-white/90 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <AlertCircle className="h-5 w-5 text-primary" />
                      <span>Quick Guide</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-sm text-muted-foreground">Select your location</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                        <span className="text-sm text-muted-foreground">Choose the company</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                        <span className="text-sm text-muted-foreground">Select your host</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                        <span className="text-sm text-muted-foreground">Fill in your details</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
          )}
        </div>
      </div>

      {/* Inactivity Warning Dialog */}
      <InactivityWarningDialog
        open={showInactivityWarning}
        onContinue={dismissInactivityWarning}
        remainingSeconds={60}
      />
    </KioskErrorBoundary>
  );
};

export default EnhancedVisitorKiosk;