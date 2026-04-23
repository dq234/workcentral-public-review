// @ts-nocheck
/**
 * Phase 2: Enterprise Security - Multi-layer Biometric Authentication Interface
 * 
 * Advanced biometric check-in interface supporting:
 * - Fingerprint Scanning (WebAuthn) 🆕
 * - Voice Recognition 🆕
 * - Iris Detection 🆕
 * - Adaptive Authentication based on risk level
 */

import React, { useState, useRef, useEffect } from 'react';
import { Camera, Fingerprint, Mic, Eye, Shield, CheckCircle2, AlertTriangle, X, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { EnterpriseBiometricAuth, BiometricType, RiskLevel, BiometricResult } from '@/lib/ai/EnterpriseBiometricAuth';
import { VisitorManagementAI } from '@/lib/ai/AIService';

interface BiometricAuthProps {
  userId?: string;
  riskLevel?: RiskLevel;
  onAuthenticationSuccess: (results: BiometricResult[], confidence: number) => void;
  onAuthenticationFailure: (error: string) => void;
  mode?: 'checkin' | 'enrollment';
}

interface AuthenticationStep {
  biometricType: BiometricType;
  label: string;
  icon: React.ComponentType<any>;
  status: 'pending' | 'active' | 'success' | 'failed';
  confidence?: number;
  required: boolean;
}

export const MultiLayerBiometricAuth: React.FC<BiometricAuthProps> = ({
  userId = 'visitor',
  riskLevel = 'medium',
  onAuthenticationSuccess,
  onAuthenticationFailure,
  mode = 'checkin'
}) => {
  // Core state
  const [biometricAuth, setBiometricAuth] = useState<EnterpriseBiometricAuth | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentStep, setCurrentStep] = useState<BiometricType | null>(null);
  const [authenticationSteps, setAuthenticationSteps] = useState<AuthenticationStep[]>([]);
  const [overallProgress, setOverallProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedResults, setCompletedResults] = useState<BiometricResult[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Media refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<MediaRecorder | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  /**
   * Initialize biometric authentication system
   */
  useEffect(() => {
    initializeBiometricSystem();
    return () => {
      // Cleanup
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  /**
   * Initialize the enterprise biometric authentication system
   */
  const initializeBiometricSystem = async () => {
    try {
      setIsProcessing(true);
      console.log('🔒 Initializing Enterprise Biometric Authentication System...');

      // Initialize AI service and biometric auth
      const aiService = new VisitorManagementAI();
      const biometricSystem = new EnterpriseBiometricAuth(aiService);
      
      setBiometricAuth(biometricSystem);

      // Get authentication requirements based on risk level
      const stats = biometricSystem.getAuthenticationStats();
      const policy = stats.currentPolicy.adaptiveThresholds[riskLevel];
      
      // Setup authentication steps
      const steps: AuthenticationStep[] = [
        {
          biometricType: 'facial' as BiometricType,
          label: 'Facial Recognition',
          icon: Camera,
          status: policy.requiredBiometrics.includes('facial') ? 'pending' : 'success',
          required: policy.requiredBiometrics.includes('facial')
        },
        {
          biometricType: 'fingerprint' as BiometricType,
          label: 'Fingerprint Scan',
          icon: Fingerprint,
          status: policy.requiredBiometrics.includes('fingerprint') ? 'pending' : 'success',
          required: policy.requiredBiometrics.includes('fingerprint')
        },
        {
          biometricType: 'voice' as BiometricType,
          label: 'Voice Recognition',
          icon: Mic,
          status: policy.requiredBiometrics.includes('voice') ? 'pending' : 'success',
          required: policy.requiredBiometrics.includes('voice')
        },
        {
          biometricType: 'iris' as BiometricType,
          label: 'Iris Scan',
          icon: Eye,
          status: policy.requiredBiometrics.includes('iris') ? 'pending' : 'success',
          required: policy.requiredBiometrics.includes('iris')
        }
      ].filter(step => step.required);

      setAuthenticationSteps(steps);
      
      // Set first required step as active
      const firstStep = steps.find(step => step.status === 'pending');
      if (firstStep) {
        setCurrentStep(firstStep.biometricType);
        setAuthenticationSteps(prev => 
          prev.map(step => ({
            ...step,
            status: step.biometricType === firstStep.biometricType ? 'active' : step.status
          }))
        );
      }

      setIsInitialized(true);
      setErrorMessage(null);
      console.log(`✅ Biometric system initialized for ${riskLevel} risk level`);
      console.log(`📋 Required biometrics: ${policy.requiredBiometrics.join(', ')}`);

    } catch (error) {
      console.error('❌ Failed to initialize biometric system:', error);
      setErrorMessage('Failed to initialize biometric authentication system');
      onAuthenticationFailure('System initialization failed');
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Start camera for facial recognition or iris scanning
   */
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      
      setCameraStream(stream);
      setIsCameraActive(true);
    } catch (error) {
      console.error('❌ Camera access failed:', error);
      setErrorMessage('Camera access required for biometric authentication');
    }
  };

  /**
   * Stop camera
   */
  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  /**
   * Capture facial image for recognition
   */
  const captureFacialImage = (): ImageData | null => {
    if (!videoRef.current || !canvasRef.current) return null;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  };

  /**
   * Start voice recording
   */
  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: 'audio/wav' });
        processVoiceAuthentication(audioBlob);
      };

      audioRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      
      // Start recording timer
      const timer = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 5) { // 5 second recording
            stopVoiceRecording();
            clearInterval(timer);
            return 0;
          }
          return prev + 0.1;
        });
      }, 100);

    } catch (error) {
      console.error('❌ Voice recording failed:', error);
      setErrorMessage('Microphone access required for voice authentication');
    }
  };

  /**
   * Stop voice recording
   */
  const stopVoiceRecording = () => {
    if (audioRef.current && audioRef.current.state === 'recording') {
      audioRef.current.stop();
    }
    setIsRecording(false);
    setRecordingTime(0);
  };

  /**
   * Process facial recognition authentication
   */
  const processFacialAuthentication = async () => {
    if (!biometricAuth) return;

    setIsProcessing(true);
    try {
      const faceImage = captureFacialImage();
      if (!faceImage) {
        throw new Error('Failed to capture facial image');
      }

      const authResult = await biometricAuth.authenticateUser(
        userId,
        { faceImage },
        riskLevel
      );

      const faceResult = authResult.results.find(r => r.biometricType === 'facial');
      if (faceResult) {
        handleBiometricResult(faceResult);
      }

    } catch (error) {
      console.error('❌ Facial authentication failed:', error);
      handleBiometricResult({
        success: false,
        confidence: 0,
        biometricType: 'facial',
        timestamp: new Date().toISOString(),
        livnessDetected: false,
        spoofingAttempt: true,
        qualityScore: 0,
        errorMessage: error.message
      });
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Process fingerprint authentication
   */
  const processFingerprintAuthentication = async () => {
    if (!biometricAuth) return;

    setIsProcessing(true);
    try {
      // Generate a credential ID for demo purposes
      // In production, this would be retrieved from user's stored credentials
      const credentialId = `fingerprint-${userId}`;

      const authResult = await biometricAuth.authenticateUser(
        userId,
        { fingerprintCredential: credentialId },
        riskLevel
      );

      const fingerprintResult = authResult.results.find(r => r.biometricType === 'fingerprint');
      if (fingerprintResult) {
        handleBiometricResult(fingerprintResult);
      }

    } catch (error) {
      console.error('❌ Fingerprint authentication failed:', error);
      handleBiometricResult({
        success: false,
        confidence: 0,
        biometricType: 'fingerprint',
        timestamp: new Date().toISOString(),
        livnessDetected: false,
        spoofingAttempt: false,
        qualityScore: 0,
        errorMessage: error.message
      });
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Process voice authentication
   */
  const processVoiceAuthentication = async (audioBlob: Blob) => {
    if (!biometricAuth) return;

    setIsProcessing(true);
    try {
      const authResult = await biometricAuth.authenticateUser(
        userId,
        { voiceAudio: audioBlob },
        riskLevel
      );

      const voiceResult = authResult.results.find(r => r.biometricType === 'voice');
      if (voiceResult) {
        handleBiometricResult(voiceResult);
      }

    } catch (error) {
      console.error('❌ Voice authentication failed:', error);
      handleBiometricResult({
        success: false,
        confidence: 0,
        biometricType: 'voice',
        timestamp: new Date().toISOString(),
        livnessDetected: false,
        spoofingAttempt: true,
        qualityScore: 0,
        errorMessage: error.message
      });
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Process iris authentication
   */
  const processIrisAuthentication = async () => {
    if (!biometricAuth) return;

    setIsProcessing(true);
    try {
      const eyeImage = captureFacialImage(); // Reuse camera capture for iris
      if (!eyeImage) {
        throw new Error('Failed to capture iris image');
      }

      const authResult = await biometricAuth.authenticateUser(
        userId,
        { eyeImage },
        riskLevel
      );

      const irisResult = authResult.results.find(r => r.biometricType === 'iris');
      if (irisResult) {
        handleBiometricResult(irisResult);
      }

    } catch (error) {
      console.error('❌ Iris authentication failed:', error);
      handleBiometricResult({
        success: false,
        confidence: 0,
        biometricType: 'iris',
        timestamp: new Date().toISOString(),
        livnessDetected: false,
        spoofingAttempt: true,
        qualityScore: 0,
        errorMessage: error.message
      });
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Handle biometric authentication result
   */
  const handleBiometricResult = (result: BiometricResult) => {
    console.log(`🔍 ${result.biometricType} authentication result:`, result);

    // Update step status
    setAuthenticationSteps(prev =>
      prev.map(step => {
        if (step.biometricType === result.biometricType) {
          return {
            ...step,
            status: result.success ? 'success' : 'failed',
            confidence: result.confidence
          };
        }
        return step;
      })
    );

    // Add to completed results
    setCompletedResults(prev => [...prev, result]);

    // Move to next step or complete
    const currentStepIndex = authenticationSteps.findIndex(
      step => step.biometricType === result.biometricType
    );
    const nextStep = authenticationSteps[currentStepIndex + 1];

    if (nextStep && nextStep.status === 'pending') {
      setCurrentStep(nextStep.biometricType);
      setAuthenticationSteps(prev =>
        prev.map(step => ({
          ...step,
          status: step.biometricType === nextStep.biometricType ? 'active' : step.status
        }))
      );
    } else {
      // Authentication complete
      checkAuthenticationComplete();
    }

    // Update progress
    const completedCount = authenticationSteps.filter(
      step => step.status === 'success'
    ).length + (result.success ? 1 : 0);
    setOverallProgress((completedCount / authenticationSteps.length) * 100);
  };

  /**
   * Check if authentication is complete and successful
   */
  const checkAuthenticationComplete = () => {
    const results = [...completedResults];
    const successfulResults = results.filter(r => r.success);
    const requiredCount = authenticationSteps.filter(step => step.required).length;
    
    if (successfulResults.length >= requiredCount) {
      const overallConfidence = successfulResults.reduce(
        (sum, r) => sum + r.confidence, 0
      ) / successfulResults.length;

      console.log(`✅ Multi-layer authentication complete!`);
      console.log(`📊 Overall confidence: ${overallConfidence}%`);
      
      setCurrentStep(null);
      stopCamera();
      onAuthenticationSuccess(results, overallConfidence);
    } else {
      console.log(`❌ Authentication failed - insufficient successful biometrics`);
      onAuthenticationFailure('Insufficient biometric authentication');
    }
  };

  /**
   * Get current step actions based on biometric type
   */
  const getCurrentStepActions = () => {
    if (!currentStep || isProcessing) return null;

    switch (currentStep) {
      case 'facial':
        return (
          <div className="space-y-4">
            <div className="relative">
              <video
                ref={videoRef}
                className="w-full h-64 bg-gray-100 rounded-lg object-cover"
                autoPlay
                muted
                playsInline
              />
              <canvas ref={canvasRef} className="hidden" />
              {!isCameraActive && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
                  <Button onClick={startCamera} className="flex items-center gap-2">
                    <Camera className="w-4 h-4" />
                    Start Camera
                  </Button>
                </div>
              )}
            </div>
            {isCameraActive && (
              <Button 
                onClick={processFacialAuthentication}
                className="w-full flex items-center gap-2"
                disabled={isProcessing}
              >
                <Camera className="w-4 h-4" />
                Capture Face
              </Button>
            )}
          </div>
        );

      case 'fingerprint':
        return (
          <div className="space-y-4 text-center">
            <div className="bg-blue-50 p-8 rounded-lg">
              <Fingerprint className="w-16 h-16 mx-auto text-blue-600 mb-4" />
              <p className="text-sm text-gray-600 mb-4">
                Place your finger on the fingerprint sensor or follow browser prompts
              </p>
              <Button 
                onClick={processFingerprintAuthentication}
                className="flex items-center gap-2"
                disabled={isProcessing}
              >
                <Fingerprint className="w-4 h-4" />
                Scan Fingerprint
              </Button>
            </div>
          </div>
        );

      case 'voice':
        return (
          <div className="space-y-4 text-center">
            <div className="bg-green-50 p-8 rounded-lg">
              <Mic className="w-16 h-16 mx-auto text-green-600 mb-4" />
              <p className="text-sm text-gray-600 mb-4">
                Say: "My voice is my passport. WorkCentral security verification."
              </p>
              {isRecording ? (
                <div className="space-y-2">
                  <Progress value={(recordingTime / 5) * 100} className="w-full" />
                  <p className="text-sm font-medium">Recording... {(5 - recordingTime).toFixed(1)}s</p>
                  <Button 
                    onClick={stopVoiceRecording}
                    variant="destructive"
                    className="flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Stop Recording
                  </Button>
                </div>
              ) : (
                <Button 
                  onClick={startVoiceRecording}
                  className="flex items-center gap-2"
                  disabled={isProcessing}
                >
                  <Mic className="w-4 h-4" />
                  Start Voice Recording
                </Button>
              )}
            </div>
          </div>
        );

      case 'iris':
        return (
          <div className="space-y-4">
            <div className="relative">
              <video
                ref={videoRef}
                className="w-full h-64 bg-gray-100 rounded-lg object-cover"
                autoPlay
                muted
                playsInline
              />
              {!isCameraActive && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
                  <Button onClick={startCamera} className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    Start Camera
                  </Button>
                </div>
              )}
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 text-center">
                Look directly into the camera for iris scanning
              </p>
            </div>
            {isCameraActive && (
              <Button 
                onClick={processIrisAuthentication}
                className="w-full flex items-center gap-2"
                disabled={isProcessing}
              >
                <Eye className="w-4 h-4" />
                Scan Iris
              </Button>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  if (!isInitialized) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-x-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Initializing Enterprise Security System...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              Enterprise Biometric Authentication
            </CardTitle>
            <CardDescription>
              {mode === 'enrollment' ? 'Biometric Enrollment' : `${riskLevel.toUpperCase()} Security Check-in`}
            </CardDescription>
          </div>
          <Badge variant={riskLevel === 'critical' ? 'destructive' : riskLevel === 'high' ? 'destructive' : 'default'}>
            {riskLevel.toUpperCase()} RISK
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Overall Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Authentication Progress</span>
            <span>{Math.round(overallProgress)}%</span>
          </div>
          <Progress value={overallProgress} className="w-full" />
        </div>

        {/* Authentication Steps */}
        <div className="grid grid-cols-2 gap-2">
          {authenticationSteps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.biometricType}
                className={`p-3 rounded-lg border-2 transition-all ${
                  step.status === 'active'
                    ? 'border-blue-500 bg-blue-50'
                    : step.status === 'success'
                    ? 'border-green-500 bg-green-50'
                    : step.status === 'failed'
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Icon className={`w-4 h-4 ${
                    step.status === 'active' ? 'text-blue-600' :
                    step.status === 'success' ? 'text-green-600' :
                    step.status === 'failed' ? 'text-red-600' : 'text-gray-400'
                  }`} />
                  <span className="text-xs font-medium">{step.label}</span>
                  {step.status === 'success' && (
                    <CheckCircle2 className="w-3 h-3 text-green-600 ml-auto" />
                  )}
                  {step.status === 'failed' && (
                    <AlertTriangle className="w-3 h-3 text-red-600 ml-auto" />
                  )}
                </div>
                {step.confidence !== undefined && (
                  <div className="mt-1 text-xs text-gray-600">
                    {step.confidence}% confidence
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Error Message */}
        {errorMessage && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        {/* Current Step Actions */}
        {currentStep && (
          <div className="space-y-4">
            <h3 className="font-semibold text-center">
              {authenticationSteps.find(s => s.biometricType === currentStep)?.label}
            </h3>
            {getCurrentStepActions()}
          </div>
        )}

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="flex items-center justify-center space-x-2 py-4">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Processing biometric data...</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MultiLayerBiometricAuth;