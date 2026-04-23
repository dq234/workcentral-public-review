import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Calendar, Send, UserPlus, CheckCircle2 } from 'lucide-react';
import { sanitizeInput } from '@/lib/inputSanitization';
import { useTranslation } from '@/hooks/useTranslation';
import { LanguageSelector } from '@/components/kiosk/LanguageSelector';

export const VisitorPreRegistrationPortal: React.FC = () => {
  const { toast } = useToast();
  const { t, language, changeLanguage, availableLanguages } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    visitorType: 'business' as const,
    visitDate: '',
    purposeOfVisit: '',
    hostEmail: '',
    additionalNotes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const sanitized = {
        first_name: sanitizeInput.name(formData.firstName),
        last_name: sanitizeInput.name(formData.lastName),
        email: sanitizeInput.email(formData.email),
        phone: sanitizeInput.phone(formData.phone),
        company: sanitizeInput.company(formData.company),
        visitor_type: formData.visitorType,
        visit_date: formData.visitDate,
        purpose_of_visit: sanitizeInput.textarea(formData.purposeOfVisit, 500),
        host_email: sanitizeInput.email(formData.hostEmail),
        additional_notes: sanitizeInput.textarea(formData.additionalNotes, 1000),
        status: 'pending',
        registration_data: formData
      };

      const { error } = await supabase
        .from('visitor_preregistrations')
        .insert([sanitized]);

      if (error) throw error;

      setIsSuccess(true);
      toast({
        title: t('kiosk.checkInSuccess'),
        description: t('kiosk.emailFeedbackLink'),
      });

      setTimeout(() => {
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          company: '',
          visitorType: 'business',
          visitDate: '',
          purposeOfVisit: '',
          hostEmail: '',
          additionalNotes: ''
        });
        setIsSuccess(false);
      }, 5000);

    } catch (error: any) {
      console.error('Pre-registration error:', error);
      toast({
        title: t('common.error'),
        description: error.message || t('errors.submissionFailed'),
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold">{t('kiosk.checkInSuccess')}</h2>
            <p className="text-muted-foreground">
              Check your email for your QR code and visit details
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12 px-4">
      <div className="container mx-auto max-w-3xl">
        <div className="flex justify-end mb-4">
          <LanguageSelector
            currentLanguage={language}
            onLanguageChange={changeLanguage}
            availableLanguages={availableLanguages}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <UserPlus className="h-6 w-6" />
              Visitor Pre-Registration
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Register in advance for a seamless check-in experience
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">{t('kiosk.firstName')} *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                    required
                    maxLength={50}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName">{t('kiosk.lastName')} *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                    required
                    maxLength={50}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">{t('kiosk.email')} *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">{t('kiosk.phone')}</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="company">{t('kiosk.company')} *</Label>
                <Input
                  id="company"
                  value={formData.company}
                  onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                  required
                  maxLength={100}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="visitorType">{t('kiosk.visitorType')} *</Label>
                  <Select 
                    value={formData.visitorType} 
                    onValueChange={(value: any) => setFormData(prev => ({ ...prev, visitorType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="business">{t('visitorTypes.business')}</SelectItem>
                      <SelectItem value="interview">{t('visitorTypes.interview')}</SelectItem>
                      <SelectItem value="delivery">{t('visitorTypes.delivery')}</SelectItem>
                      <SelectItem value="service_provider">{t('visitorTypes.service_provider')}</SelectItem>
                      <SelectItem value="vip">{t('visitorTypes.vip')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="visitDate">Expected Visit Date *</Label>
                  <Input
                    id="visitDate"
                    type="date"
                    value={formData.visitDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, visitDate: e.target.value }))}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="hostEmail">Host Email Address *</Label>
                <Input
                  id="hostEmail"
                  type="email"
                  value={formData.hostEmail}
                  onChange={(e) => setFormData(prev => ({ ...prev, hostEmail: e.target.value }))}
                  required
                  placeholder="person.to.meet@company.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="purposeOfVisit">{t('kiosk.purposeOfVisit')} *</Label>
                <Textarea
                  id="purposeOfVisit"
                  value={formData.purposeOfVisit}
                  onChange={(e) => setFormData(prev => ({ ...prev, purposeOfVisit: e.target.value }))}
                  required
                  rows={3}
                  maxLength={500}
                  placeholder="Brief description..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="additionalNotes">Additional Notes</Label>
                <Textarea
                  id="additionalNotes"
                  value={formData.additionalNotes}
                  onChange={(e) => setFormData(prev => ({ ...prev, additionalNotes: e.target.value }))}
                  rows={3}
                  maxLength={1000}
                  placeholder="Special requirements..."
                />
              </div>

              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full"
                size="lg"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {t('common.loading')}
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    {t('common.submit')}
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VisitorPreRegistrationPortal;
