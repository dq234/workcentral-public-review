
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Clock, Bell, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const BusinessSetupPausedPage: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    state: '',
    serviceNeeded: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const notes = `State: ${formData.state}, Service: ${formData.serviceNeeded}`;
      
      const { error } = await supabase
        .from('marketing_leads')
        .insert({
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          source: 'business_setup_waitlist',
          status: 'new',
          notes
        });

      if (error) throw error;

      // Send sales notification
      await supabase.functions.invoke('send-lead-notification', {
        body: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          source: 'business_setup_waitlist',
          notes
        }
      });

      toast.success('You\'ve been added to the waitlist!', {
        description: 'We\'ll notify you when Business Setup services resume.'
      });

      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        state: '',
        serviceNeeded: ''
      });
    } catch (error) {
      console.error('Waitlist submission error:', error);
      toast.error('Failed to join waitlist. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Business Setup Services - Temporarily Paused | WorkCentral</title>
        <meta name="description" content="Business setup and company registration services are temporarily paused. Join the waitlist to be notified when services resume." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-muted/50 to-background pt-24 pb-16">
        <div className="container max-w-2xl mx-auto px-4">
          <Link to="/" className="inline-flex items-center text-muted-foreground hover:text-primary mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>

          <Card className="border-amber-200 bg-amber-50/50">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-amber-600" />
              </div>
              <CardTitle className="text-2xl">Business Setup Services Temporarily Paused</CardTitle>
              <CardDescription className="text-base mt-2">
                Due to regulatory constraints, our company registration and business setup services are currently on hold. 
                We apologize for any inconvenience.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center gap-2 text-muted-foreground mb-8">
                <Clock className="w-5 h-5" />
                <span>Expected to resume soon</span>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Bell className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold">Join the Waitlist</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-6">
                  Be the first to know when our Business Setup services are available again.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="state">State</Label>
                    <Select value={formData.state} onValueChange={(v) => setFormData({ ...formData, state: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your state" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lagos">Lagos</SelectItem>
                        <SelectItem value="abuja">Abuja (FCT)</SelectItem>
                        <SelectItem value="rivers">Rivers</SelectItem>
                        <SelectItem value="oyo">Oyo</SelectItem>
                        <SelectItem value="kano">Kano</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="serviceNeeded">Service Needed</Label>
                    <Select value={formData.serviceNeeded} onValueChange={(v) => setFormData({ ...formData, serviceNeeded: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select service type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="company-registration">Company Registration (CAC)</SelectItem>
                        <SelectItem value="business-name">Business Name Registration</SelectItem>
                        <SelectItem value="ngo-registration">NGO Registration</SelectItem>
                        <SelectItem value="tax-registration">Tax Registration (TIN/VAT)</SelectItem>
                        <SelectItem value="full-package">Full Business Setup Package</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? 'Joining...' : 'Join Waitlist'}
                  </Button>
                </form>
              </div>

              <div className="mt-8 text-center">
                <p className="text-sm text-muted-foreground mb-4">
                  Looking for workspace solutions in the meantime?
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/services/private-offices">Private Offices</Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/services/meeting-training-rooms">Meeting Rooms</Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/virtual-office">Virtual Office</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default BusinessSetupPausedPage;
