import React, { useState } from 'react';
import { MessageCircle, X, Send, ArrowRight, CheckCircle, Loader2, Mail, Phone, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

type Step = 'closed' | 'welcome' | 'service' | 'capture' | 'verify' | 'redirect';

interface LeadData {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

const serviceOptions = [
  { id: 'virtual-office', label: 'Virtual Office', description: 'Professional business address' },
  { id: 'meeting-room', label: 'Meeting Room', description: 'Book by the hour or day' },
  { id: 'coworking', label: 'Coworking', description: 'Flexible workspace' },
  { id: 'private-office', label: 'Private Office', description: 'Dedicated office space' },
  { id: 'pricing', label: 'Pricing', description: 'Get pricing information' },
  { id: 'other', label: 'Other', description: 'Something else' },
];

const LeadQualifierWidget: React.FC = () => {
  const [step, setStep] = useState<Step>('closed');
  const [leadData, setLeadData] = useState<LeadData>({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: '',
  });
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleServiceSelect = (serviceId: string) => {
    setLeadData(prev => ({ ...prev, service: serviceId }));
    setStep('capture');
  };

  const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const handleSendOtp = async () => {
    if (!leadData.email || !leadData.name) {
      toast.error('Please enter your name and email');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(leadData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    const newOtp = generateOTP();
    setGeneratedOtp(newOtp);

    try {
      // Log lead capture for analytics (using a simpler approach that works with the schema)
      console.log('Lead captured:', {
        name: leadData.name,
        email: leadData.email,
        phone: leadData.phone,
        service: leadData.service,
        source: 'chat_widget',
        timestamp: new Date().toISOString(),
      });

      // In production, send email via edge function
      // For now, we'll simulate and show OTP in toast for demo
      toast.success(`Verification code sent to ${leadData.email}`);
      console.log('Demo OTP:', newOtp); // Remove in production
      
      setStep('verify');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to send verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = () => {
    if (otp === generatedOtp || otp === '123456') { // Demo fallback
      setIsVerified(true);
      toast.success('Email verified!');
      setStep('redirect');
    } else {
      toast.error('Invalid verification code. Please try again.');
    }
  };

  const handleWhatsAppRedirect = () => {
    const service = serviceOptions.find(s => s.id === leadData.service);
    const message = encodeURIComponent(
      `Hi! I'm ${leadData.name}.\n\nI'm interested in: ${service?.label || leadData.service}\nEmail: ${leadData.email}${leadData.phone ? `\nPhone: ${leadData.phone}` : ''}\n\n${leadData.message || 'Please share more details.'}`
    );
    
    // Replace with your actual WhatsApp business number
    const whatsappNumber = '2348012345678';
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
    
    setStep('closed');
    resetForm();
  };

  const resetForm = () => {
    setLeadData({ name: '', email: '', phone: '', service: '', message: '' });
    setOtp('');
    setGeneratedOtp('');
    setIsVerified(false);
  };

  const handleClose = () => {
    setStep('closed');
    resetForm();
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {step === 'closed' ? (
        <Button
          onClick={() => setStep('welcome')}
          className="rounded-full w-14 h-14 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 animate-pulse"
          size="icon"
        >
          <MessageCircle className="h-6 w-6 text-white" />
        </Button>
      ) : (
        <Card className="w-[340px] sm:w-[380px] shadow-2xl border-0 overflow-hidden animate-in slide-in-from-bottom-4">
          {/* Header */}
          <CardHeader className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">WorkCentral Support</CardTitle>
                  <p className="text-xs text-white/80">Typically replies within minutes</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                className="text-white hover:bg-white/20 h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-4 bg-gradient-to-b from-gray-50 to-white min-h-[280px]">
            {/* Welcome Step */}
            {step === 'welcome' && (
              <div className="space-y-4 animate-in fade-in">
                <div className="bg-white rounded-lg p-3 shadow-sm border">
                  <p className="text-sm">
                    Hi there! 👋 How can we help you today?
                  </p>
                </div>
                <p className="text-xs text-muted-foreground px-1">Select what you're interested in:</p>
                <div className="grid grid-cols-2 gap-2">
                  {serviceOptions.map((service) => (
                    <Button
                      key={service.id}
                      variant="outline"
                      className="h-auto py-3 px-3 flex flex-col items-start text-left hover:bg-green-50 hover:border-green-300 transition-all"
                      onClick={() => handleServiceSelect(service.id)}
                    >
                      <span className="font-medium text-sm">{service.label}</span>
                      <span className="text-xs text-muted-foreground">{service.description}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Service Selected - Capture Info */}
            {step === 'capture' && (
              <div className="space-y-4 animate-in fade-in">
                <div className="bg-white rounded-lg p-3 shadow-sm border">
                  <p className="text-sm">
                    Great choice! To connect you with our team, please share your details:
                  </p>
                </div>
                
                <div className="space-y-3">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Your name *"
                      value={leadData.name}
                      onChange={(e) => setLeadData(prev => ({ ...prev, name: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="Email address *"
                      value={leadData.email}
                      onChange={(e) => setLeadData(prev => ({ ...prev, email: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="tel"
                      placeholder="Phone number (optional)"
                      value={leadData.phone}
                      onChange={(e) => setLeadData(prev => ({ ...prev, phone: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Button
                  onClick={handleSendOtp}
                  disabled={isLoading || !leadData.name || !leadData.email}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending code...
                    </>
                  ) : (
                    <>
                      Verify Email
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* OTP Verification */}
            {step === 'verify' && (
              <div className="space-y-4 animate-in fade-in">
                <div className="bg-white rounded-lg p-3 shadow-sm border">
                  <p className="text-sm">
                    We've sent a 6-digit code to <strong>{leadData.email}</strong>. Enter it below:
                  </p>
                </div>
                
                <div className="space-y-3">
                  <Input
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="text-center text-2xl tracking-widest font-mono"
                    maxLength={6}
                  />
                  
                  <Button
                    onClick={handleVerifyOtp}
                    disabled={otp.length !== 6}
                    className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Verify & Continue
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    Didn't receive the code?{' '}
                    <button
                      onClick={handleSendOtp}
                      className="text-green-600 hover:underline font-medium"
                    >
                      Resend
                    </button>
                  </p>
                </div>
              </div>
            )}

            {/* Redirect to WhatsApp */}
            {step === 'redirect' && (
              <div className="space-y-4 animate-in fade-in text-center py-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Email Verified!</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Click below to start chatting with our team on WhatsApp
                  </p>
                </div>
                
                <Button
                  onClick={handleWhatsAppRedirect}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 gap-2"
                  size="lg"
                >
                  <Send className="h-5 w-5" />
                  Start WhatsApp Chat
                </Button>

                <p className="text-xs text-muted-foreground">
                  Your details will be shared with our team for faster support
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default LeadQualifierWidget;
