import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Link2, Copy, Mail, MessageSquare, Share2 } from 'lucide-react';
import { toast } from 'sonner';

const FeedbackURLBuilder = () => {
  const [location, setLocation] = useState('');
  const [service, setService] = useState('workspace_booking');
  const [stage, setStage] = useState('post_service');
  const [utmSource, setUtmSource] = useState('');
  const [utmMedium, setUtmMedium] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');

  const baseUrl = window.location.origin;

  const locations = [
    { value: 'alaka-estate-surulere', label: 'Alaka Estate Hub' },
    { value: 'lagos-ogunlana', label: 'Ogunlana Hub' },
    { value: 'lagos-ilupeju', label: 'Ilupeju Hub' },
    { value: 'portharcourt-gra', label: 'Port Harcourt - Glass House Hub' }
  ];

  const services = [
    { value: 'workspace_booking', label: 'Coworking Space' },
    { value: 'meeting_rooms', label: 'Meeting Rooms' },
    { value: 'training_services', label: 'Training Services' },
    { value: 'private_office', label: 'Private Office' },
    { value: 'shared_spaces', label: 'Shared Spaces' },
    { value: 'virtual_office', label: 'Virtual Office' }
  ];

  const stages = [
    { value: 'post_service', label: 'After Service' },
    { value: 'post_booking', label: 'After Booking' },
    { value: 'follow_up', label: 'Follow-up' },
    { value: 'retention_check', label: 'Retention Check' }
  ];

  const buildUrl = () => {
    let url = `${baseUrl}/feedback?service=${service}&stage=${stage}`;
    
    if (location) {
      url += `&location=${location}`;
    }

    if (utmSource) {
      url += `&utm_source=${utmSource}`;
    }

    if (utmMedium) {
      url += `&utm_medium=${utmMedium}`;
    }

    if (utmCampaign) {
      url += `&utm_campaign=${utmCampaign}`;
    }

    return url;
  };

  const fullUrl = buildUrl();

  const copyUrl = () => {
    navigator.clipboard.writeText(fullUrl);
    toast.success('URL copied to clipboard!');
  };

  const generateEmailTemplate = () => {
    const serviceLabel = services.find(s => s.value === service)?.label || service;
    const locationLabel = location ? locations.find(l => l.value === location)?.label : '';

    const template = `
Subject: We'd Love Your Feedback! 🌟

Hi there,

Thank you for using our ${serviceLabel} service${locationLabel ? ` at ${locationLabel}` : ''}!

Your feedback helps us serve you better. Please take 2 minutes to share your experience:

${fullUrl}

Your insights matter to us and help our entire community grow.

Best regards,
The WorkCentral Team
    `.trim();

    navigator.clipboard.writeText(template);
    toast.success('Email template copied!');
  };

  const generateSMSTemplate = () => {
    const template = `Thanks for visiting WorkCentral! Share your feedback here: ${fullUrl}`;
    navigator.clipboard.writeText(template);
    toast.success('SMS template copied!');
  };

  const generateWhatsAppLink = () => {
    const message = `Hi! We'd love to hear about your experience at WorkCentral. Please share your feedback: ${fullUrl}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Link2 className="w-6 h-6 text-primary" />
            <CardTitle>Feedback URL Builder</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Hub Location (Optional)</Label>
              <Select value={location} onValueChange={setLocation}>
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Locations</SelectItem>
                  {locations.map(loc => (
                    <SelectItem key={loc.value} value={loc.value}>
                      {loc.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Service Type</Label>
              <Select value={service} onValueChange={setService}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {services.map(srv => (
                    <SelectItem key={srv.value} value={srv.value}>
                      {srv.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Feedback Stage</Label>
              <Select value={stage} onValueChange={setStage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {stages.map(stg => (
                    <SelectItem key={stg.value} value={stg.value}>
                      {stg.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>UTM Source (Optional)</Label>
              <Input
                placeholder="e.g., email, sms, qr_code"
                value={utmSource}
                onChange={(e) => setUtmSource(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>UTM Medium (Optional)</Label>
              <Input
                placeholder="e.g., table_tent, booking_email"
                value={utmMedium}
                onChange={(e) => setUtmMedium(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>UTM Campaign (Optional)</Label>
              <Input
                placeholder="e.g., q1_feedback_2025"
                value={utmCampaign}
                onChange={(e) => setUtmCampaign(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Generated URL</Label>
            <div className="flex gap-2">
              <Textarea 
                value={fullUrl} 
                readOnly 
                className="font-mono text-sm"
                rows={3}
              />
              <Button onClick={copyUrl} variant="outline" size="icon">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={generateEmailTemplate} variant="outline">
              <Mail className="w-4 h-4 mr-2" />
              Copy Email Template
            </Button>
            <Button onClick={generateSMSTemplate} variant="outline">
              <MessageSquare className="w-4 h-4 mr-2" />
              Copy SMS Template
            </Button>
            <Button onClick={generateWhatsAppLink} variant="outline">
              <Share2 className="w-4 h-4 mr-2" />
              Share via WhatsApp
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-sm">Quick Templates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-background rounded-lg space-y-2">
              <Badge variant="outline">Table Tent QR Code</Badge>
              <p className="text-xs text-muted-foreground">
                Use: utm_source=qr_code&utm_medium=table_tent
              </p>
            </div>

            <div className="p-3 bg-background rounded-lg space-y-2">
              <Badge variant="outline">Booking Confirmation Email</Badge>
              <p className="text-xs text-muted-foreground">
                Use: utm_source=email&utm_medium=booking_confirmation
              </p>
            </div>

            <div className="p-3 bg-background rounded-lg space-y-2">
              <Badge variant="outline">Follow-up SMS</Badge>
              <p className="text-xs text-muted-foreground">
                Use: utm_source=sms&utm_medium=post_service_followup
              </p>
            </div>

            <div className="p-3 bg-background rounded-lg space-y-2">
              <Badge variant="outline">Reception iPad</Badge>
              <p className="text-xs text-muted-foreground">
                Use: utm_source=ipad&utm_medium=reception_kiosk
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FeedbackURLBuilder;
