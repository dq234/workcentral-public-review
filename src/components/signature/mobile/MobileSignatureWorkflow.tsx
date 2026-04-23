import React, { useState } from 'react';
import { NativeMobileLayout } from '@/components/mobile/NativeMobileLayout';
import { MobileSignatureCanvas } from './MobileSignatureCanvas';
import { MobileDocumentViewer } from './MobileDocumentViewer';
import { MobileSignatureForm } from './MobileSignatureForm';
import { NativeButton } from '@/components/mobile/enhanced/NativeButton';
import { GestureNavigation } from '@/components/mobile/enhanced/GestureNavigation';
import { NativeFeatures } from '@/services/native/nativeFeatures';
import { isNativeApp } from '@/utils/capacitor/platformDetector';
import { useIsMobile } from '@/hooks/use-mobile';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { FileText, PenTool, User, Camera, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Document {
  id: string;
  name: string;
  content: string;
  status: 'pending' | 'signed' | 'viewed';
}

interface MobileSignatureWorkflowProps {
  documents: Document[];
  onComplete: (signatures: { documentId: string; signature: string; metadata: any }[]) => void;
  onCancel: () => void;
  requireIdVerification?: boolean;
  allowPhotographicSignature?: boolean;
}

type Step = 'documents' | 'form' | 'id-verification' | 'signature' | 'review';

export const MobileSignatureWorkflow: React.FC<MobileSignatureWorkflowProps> = ({
  documents,
  onComplete,
  onCancel,
  requireIdVerification = false,
  allowPhotographicSignature = false
}) => {
  const [currentStep, setCurrentStep] = useState<Step>('documents');
  const [currentDocumentIndex, setCurrentDocumentIndex] = useState(0);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [idVerification, setIdVerification] = useState<string | null>(null);
  const [signatures, setSignatures] = useState<{ documentId: string; signature: string; metadata: any }[]>([]);
  const isMobile = useIsMobile();

  const steps: { key: Step; label: string; icon: React.ComponentType }[] = [
    { key: 'documents', label: 'Review Documents', icon: FileText },
    { key: 'form', label: 'Personal Info', icon: User },
    ...(requireIdVerification ? [{ key: 'id-verification' as Step, label: 'ID Verification', icon: Camera }] : []),
    { key: 'signature', label: 'Sign Documents', icon: PenTool },
    { key: 'review', label: 'Review & Complete', icon: CheckCircle }
  ];

  const currentStepIndex = steps.findIndex(step => step.key === currentStep);
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  const handleDocumentViewed = () => {
    if (currentDocumentIndex < documents.length - 1) {
      setCurrentDocumentIndex(prev => prev + 1);
    } else {
      setCurrentStep('form');
    }
  };

  const handleFormComplete = (info: any) => {
    setUserInfo(info);
    if (requireIdVerification) {
      setCurrentStep('id-verification');
    } else {
      setCurrentStep('signature');
    }
  };

  const handleIdVerification = async () => {
    if (!isNativeApp()) {
      toast.error('ID verification requires the mobile app');
      return;
    }

    try {
      await NativeFeatures.hapticFeedback('medium');
      const photo = await NativeFeatures.takePicture({
        quality: 90,
        source: 'camera' as any
      });
      
      setIdVerification(photo.dataUrl);
      setCurrentStep('signature');
      toast.success('ID verification completed');
    } catch (error) {
      console.error('Error taking ID photo:', error);
      toast.error('Failed to capture ID photo');
    }
  };

  const handleSignatureComplete = (dataUrl: string) => {
    const currentDocument = documents[currentDocumentIndex];
    const newSignature = {
      documentId: currentDocument.id,
      signature: dataUrl,
      metadata: {
        timestamp: new Date().toISOString(),
        userInfo,
        idVerification,
        device: isNativeApp() ? 'mobile-app' : 'mobile-web'
      }
    };

    setSignatures(prev => [...prev, newSignature]);

    // Check if all documents are signed
    if (signatures.length + 1 >= documents.length) {
      setCurrentStep('review');
    } else {
      // Move to next document
      setCurrentDocumentIndex(prev => prev + 1);
    }
  };

  const handleComplete = async () => {
    if (isNativeApp()) {
      await NativeFeatures.hapticFeedback('heavy');
    }
    onComplete(signatures);
  };

  const handleBack = async () => {
    if (isNativeApp()) {
      await NativeFeatures.hapticFeedback('light');
    }

    switch (currentStep) {
      case 'form':
        setCurrentStep('documents');
        setCurrentDocumentIndex(0);
        break;
      case 'id-verification':
        setCurrentStep('form');
        break;
      case 'signature':
        if (requireIdVerification) {
          setCurrentStep('id-verification');
        } else {
          setCurrentStep('form');
        }
        break;
      case 'review':
        setCurrentStep('signature');
        setCurrentDocumentIndex(documents.length - 1);
        break;
      default:
        onCancel();
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'documents':
        return (
          <MobileDocumentViewer
            document={documents[currentDocumentIndex]}
            onComplete={handleDocumentViewed}
            onCancel={onCancel}
            currentIndex={currentDocumentIndex}
            totalDocuments={documents.length}
          />
        );

      case 'form':
        return (
          <MobileSignatureForm
            onComplete={handleFormComplete}
            onBack={handleBack}
            initialData={userInfo}
          />
        );

      case 'id-verification':
        return (
          <div className="space-y-6 p-4">
            <div className="text-center">
              <Camera className="h-16 w-16 mx-auto mb-4 text-primary" />
              <h2 className="text-xl font-semibold mb-2">ID Verification Required</h2>
              <p className="text-muted-foreground">
                Please take a photo of your government-issued ID to verify your identity.
              </p>
            </div>

            {idVerification && (
              <Card className="p-4">
                <img
                  src={idVerification}
                  alt="ID Verification"
                  className="w-full h-48 object-cover rounded"
                />
              </Card>
            )}

            <div className="space-y-3">
              <NativeButton
                onClick={handleIdVerification}
                className="w-full"
                hapticStyle="medium"
              >
                <Camera className="h-4 w-4 mr-2" />
                {idVerification ? 'Retake Photo' : 'Take ID Photo'}
              </NativeButton>

              {idVerification && (
                <NativeButton
                  onClick={() => setCurrentStep('signature')}
                  className="w-full"
                >
                  Continue to Signing
                </NativeButton>
              )}
            </div>
          </div>
        );

      case 'signature':
        return (
          <div className="p-4">
            <div className="mb-4">
              <h2 className="text-xl font-semibold mb-2">
                Sign Document {currentDocumentIndex + 1} of {documents.length}
              </h2>
              <p className="text-sm text-muted-foreground">
                {documents[currentDocumentIndex].name}
              </p>
            </div>

            <MobileSignatureCanvas
              onSignatureComplete={handleSignatureComplete}
              onCancel={handleBack}
              className="w-full"
            />
          </div>
        );

      case 'review':
        return (
          <div className="space-y-6 p-4">
            <div className="text-center">
              <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-500" />
              <h2 className="text-xl font-semibold mb-2">Review & Complete</h2>
              <p className="text-muted-foreground">
                Please review your signatures before completing the process.
              </p>
            </div>

            <div className="space-y-4">
              {signatures.map((sig, index) => (
                <Card key={sig.documentId} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">
                      Document {index + 1}: {documents.find(d => d.id === sig.documentId)?.name}
                    </h3>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                  <img
                    src={sig.signature}
                    alt="Signature"
                    className="w-full h-24 object-contain border rounded"
                  />
                </Card>
              ))}
            </div>

            <NativeButton
              onClick={handleComplete}
              className="w-full"
              hapticStyle="heavy"
            >
              Complete Signing Process
            </NativeButton>
          </div>
        );

      default:
        return null;
    }
  };

  if (!isMobile) {
    return (
      <div className="container mx-auto p-4">
        <Card className="p-6">
          {renderStepContent()}
        </Card>
      </div>
    );
  }

  return (
    <NativeMobileLayout
      title="Digital Signature"
      showBackButton={currentStep !== 'documents'}
      onBackClick={handleBack}
      hideNavigation
    >
      <GestureNavigation
        enableBackGesture
        onSwipeRight={currentStep !== 'documents' ? handleBack : undefined}
      >
        <div className="min-h-screen bg-background">
          {/* Progress Bar */}
          <div className="sticky top-14 bg-background border-b p-4 z-10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">
                Step {currentStepIndex + 1} of {steps.length}
              </span>
              <span className="text-sm text-muted-foreground">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step Content */}
          <div className="pb-4">
            {renderStepContent()}
          </div>
        </div>
      </GestureNavigation>
    </NativeMobileLayout>
  );
};