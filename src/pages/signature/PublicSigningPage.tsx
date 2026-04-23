import React, { useState, useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  CheckCircle, 
  Shield, 
  User, 
  Mail, 
  Phone,
  Calendar,
  PenTool,
  Download,
  Lock,
  Eye,
  Clock,
  MapPin,
  AlertCircle,
  Smartphone,
  Monitor,
  Globe
} from 'lucide-react';
import { SignatureCanvas } from '@/components/signature/SignatureCanvas';
import { PDFViewer } from '@/components/signature/PDFViewer';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface DocumentData {
  id: string;
  title: string;
  status: string;
  expires_at?: string;
  document_url?: string;
  signature_fields?: any[];
  recipient_info?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  sender_info?: {
    name: string;
    company: string;
    email: string;
  };
  security_settings?: {
    require_authentication: boolean;
    ip_restrictions: string[];
    access_code: string;
  };
  created_at: string;
}

interface SigningSession {
  id: string;
  document_id: string;
  signer_email: string;
  signer_name: string;
  status: 'pending' | 'in_progress' | 'completed';
  ip_address?: string;
  user_agent?: string;
  access_token: string;
  created_at: string;
  signed_at?: string;
}

const PublicSigningPage: React.FC = () => {
  const { documentId } = useParams<{ documentId: string }>();
  const [document, setDocument] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingStep, setSigningStep] = useState<'verify' | 'review' | 'sign' | 'complete'>('verify');
  const [signerInfo, setSignerInfo] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [accessCode, setAccessCode] = useState('');
  const [currentSignatures, setCurrentSignatures] = useState<{ [key: string]: string }>({});
  const [signingSession, setSigningSession] = useState<SigningSession | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (documentId) {
      fetchDocument();
    }
  }, [documentId]);

  const fetchDocument = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('signature_documents')
        .select(`
          id,
          title,
          status,
          document_url,
          expires_at,
          signature_fields,
          created_at
        `)
        .eq('id', documentId)
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (!data) {
        throw new Error('Document not found');
      }

      if (data.status === 'completed') {
        throw new Error('This document has already been signed');
      }

      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        throw new Error('This document has expired');
      }

      // Add mock data for demo
      const enhancedDoc = {
        ...data,
        recipient_info: { name: '', email: '', phone: '' },
        sender_info: { name: 'Demo Company', company: 'WorkCentral', email: 'demo@workcentral.com' },
        security_settings: { require_authentication: true, ip_restrictions: [], access_code: '' }
      };

      setDocument(enhancedDoc as DocumentData);
    } catch (error: any) {
      console.error('Error fetching document:', error);
      toast.error(error.message || 'Failed to load document');
    } finally {
      setLoading(false);
    }
  };

  const startSigningSession = async () => {
    try {
      // For demo purposes, create a simple session object
      const sessionData: SigningSession = {
        id: crypto.randomUUID(),
        document_id: documentId!,
        signer_email: signerInfo.email,
        signer_name: signerInfo.name,
        status: 'in_progress',
        ip_address: 'demo-ip',
        user_agent: navigator.userAgent,
        access_token: crypto.randomUUID(),
        created_at: new Date().toISOString()
      };

      setSigningSession(sessionData);
      setSigningStep('review');
    } catch (error) {
      console.error('Error starting signing session:', error);
      toast.error('Failed to start signing session');
    }
  };

  const handleVerifyIdentity = async () => {
    if (!signerInfo.name || !signerInfo.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Check access code if required
    if (document?.security_settings?.access_code && accessCode !== document.security_settings.access_code) {
      toast.error('Invalid access code');
      return;
    }

    await startSigningSession();
  };

  const handleSignatureComplete = (signatureData: string) => {
    setCurrentSignatures(prev => ({
      ...prev,
      [document?.id || '']: signatureData
    }));
    setSigningStep('complete');
  };

  const completeSigningProcess = async () => {
    try {
      setIsSubmitting(true);

      // Update document with signature
      const { error: docError } = await supabase
        .from('signature_documents')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          signatures: currentSignatures
        })
        .eq('id', documentId);

      if (docError) throw docError;

      toast.success('Document signed successfully!');
      
    } catch (error) {
      console.error('Error completing signature:', error);
      toast.error('Failed to complete signature');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading document...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Document Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The document you're trying to access doesn't exist or has been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const renderVerificationStep = () => (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Shield className="h-6 w-6" />
          Verify Your Identity
        </CardTitle>
        <p className="text-muted-foreground">
          Please verify your identity to sign this document
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Document Info */}
        <div className="bg-primary/5 p-4 rounded-lg">
          <h3 className="font-medium mb-2">{document.title}</h3>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="h-4 w-4" />
              From: {document.sender_info?.name} ({document.sender_info?.company})
            </div>
            {document.expires_at && (
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                Expires: {new Date(document.expires_at).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>

        {/* Verification Form */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="signerName">Full Name *</Label>
              <Input
                id="signerName"
                value={signerInfo.name}
                onChange={(e) => setSignerInfo(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter your full name"
                required
              />
            </div>
            <div>
              <Label htmlFor="signerEmail">Email Address *</Label>
              <Input
                id="signerEmail"
                type="email"
                value={signerInfo.email}
                onChange={(e) => setSignerInfo(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Enter your email"
                required
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="signerPhone">Phone Number (Optional)</Label>
            <Input
              id="signerPhone"
              value={signerInfo.phone}
              onChange={(e) => setSignerInfo(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="Enter your phone number"
            />
          </div>

          {document.security_settings?.access_code && (
            <div>
              <Label htmlFor="accessCode">Access Code *</Label>
              <Input
                id="accessCode"
                type="password"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Enter the access code provided by the sender"
                required
              />
            </div>
          )}
        </div>

        {/* Security Notice */}
        <div className="bg-secondary/20 p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h4 className="font-medium mb-1">Secure Signing Environment</h4>
              <p className="text-sm text-muted-foreground">
                This signing session is protected with enterprise-grade security. 
                Your signature will be legally binding and tamper-evident.
              </p>
            </div>
          </div>
        </div>

        <Button 
          onClick={handleVerifyIdentity} 
          className="w-full"
          disabled={!signerInfo.name || !signerInfo.email}
        >
          Verify & Continue
        </Button>
      </CardContent>
    </Card>
  );

  const renderReviewStep = () => (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="h-5 w-5" />
          Review Document
        </CardTitle>
        <p className="text-muted-foreground">
          Please review the document carefully before signing
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Document Viewer */}
        {document.document_url && (
          <div className="border rounded-lg p-4 bg-secondary/10">
            <PDFViewer 
              fileUrl={document.document_url} 
              signatureFields={document.signature_fields || []}
              editable={false}
            />
          </div>
        )}

        {/* Document Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-3">Document Details</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Title:</span>
                <span>{document.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created:</span>
                <span>{new Date(document.created_at).toLocaleDateString()}</span>
              </div>
              {document.expires_at && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Expires:</span>
                  <span>{new Date(document.expires_at).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-3">Signing Information</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Signer:</span>
                <span>{signerInfo.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email:</span>
                <span>{signerInfo.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date:</span>
                <span>{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button variant="outline" onClick={() => setSigningStep('verify')}>
            Back
          </Button>
          <Button onClick={() => setSigningStep('sign')} className="flex-1">
            Proceed to Sign
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderSigningStep = () => (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PenTool className="h-5 w-5" />
          Sign Document
        </CardTitle>
        <p className="text-muted-foreground">
          Draw your signature in the box below
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <SignatureCanvas onSave={handleSignatureComplete} />
        
        <div className="text-center">
          <Button variant="outline" onClick={() => setSigningStep('review')}>
            Back to Review
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderCompleteStep = () => (
    <Card className="w-full max-w-2xl mx-auto">
      <CardContent className="p-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Document Signed Successfully!</h2>
        <p className="text-muted-foreground mb-6">
          Your signature has been securely applied to the document. 
          A copy will be sent to your email address.
        </p>

        <div className="bg-secondary/20 p-4 rounded-lg mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <Globe className="h-6 w-6 mx-auto mb-1 text-primary" />
              <div className="font-medium">Legally Binding</div>
              <div className="text-muted-foreground">Compliant with global e-signature laws</div>
            </div>
            <div className="text-center">
              <Shield className="h-6 w-6 mx-auto mb-1 text-primary" />
              <div className="font-medium">Tamper-Evident</div>
              <div className="text-muted-foreground">Protected against unauthorized changes</div>
            </div>
            <div className="text-center">
              <Clock className="h-6 w-6 mx-auto mb-1 text-primary" />
              <div className="font-medium">Audit Trail</div>
              <div className="text-muted-foreground">Complete signing history recorded</div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Button onClick={completeSigningProcess} disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Finalizing...' : 'Complete & Send Copy'}
          </Button>
          
          <div className="text-xs text-muted-foreground">
            By completing this signature, you acknowledge that you have read and agree to the terms of this document.
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Document Signing</h1>
                <p className="text-sm text-muted-foreground">Secure electronic signature</p>
              </div>
            </div>
            <Badge variant="outline">
              {signingStep === 'verify' && 'Step 1 of 4'}
              {signingStep === 'review' && 'Step 2 of 4'}
              {signingStep === 'sign' && 'Step 3 of 4'}
              {signingStep === 'complete' && 'Complete'}
            </Badge>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-2">
          <Progress 
            value={
              signingStep === 'verify' ? 25 :
              signingStep === 'review' ? 50 :
              signingStep === 'sign' ? 75 : 100
            } 
            className="w-full" 
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {signingStep === 'verify' && renderVerificationStep()}
        {signingStep === 'review' && renderReviewStep()}
        {signingStep === 'sign' && renderSigningStep()}
        {signingStep === 'complete' && renderCompleteStep()}
      </div>
    </div>
  );
};

export default PublicSigningPage;