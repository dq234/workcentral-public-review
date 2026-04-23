import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, Wifi, Coffee, Car, Shield, MapPin, Check, Calendar, Phone, Mail, ArrowRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAnalytics } from '@/components/analytics/AnalyticsProvider';

// Office inventory data
const officeInventory = [
  {
    id: 'executive-suite',
    name: 'Executive Suite',
    capacity: '1-2 persons',
    priceRange: '₦150,000 - ₦200,000/month',
    location: 'Alaka Estate Hub (HQ), Surulere',
    image: '/placeholder.svg',
    amenities: ['High-speed WiFi', 'Air Conditioning', '24/7 Access', 'Reception Services'],
    features: ['Private entrance', 'City view', 'Meeting room credits'],
    available: true
  },
  {
    id: 'team-office-small',
    name: 'Team Office - Small',
    capacity: '3-5 persons',
    priceRange: '₦350,000 - ₦450,000/month',
    location: 'Ogunlana Drive Hub, Surulere',
    image: '/placeholder.svg',
    amenities: ['High-speed WiFi', 'Air Conditioning', '24/7 Access', 'Kitchen Access'],
    features: ['Dedicated parking', 'Meeting room access', 'Printing services'],
    available: true
  },
  {
    id: 'team-office-medium',
    name: 'Team Office - Medium',
    capacity: '6-10 persons',
    priceRange: '₦600,000 - ₦850,000/month',
    location: 'Ilupeju Hub',
    image: '/placeholder.svg',
    amenities: ['High-speed WiFi', 'Air Conditioning', '24/7 Access', 'Breakout Area'],
    features: ['Multiple parking spots', 'Boardroom access', 'IT support'],
    available: true
  },
  {
    id: 'enterprise-floor',
    name: 'Enterprise Floor',
    capacity: '15-30 persons',
    priceRange: 'Custom pricing',
    location: 'Multiple Locations',
    image: '/placeholder.svg',
    amenities: ['Dedicated infrastructure', 'Custom branding', 'Private amenities'],
    features: ['Full floor access', 'Custom build-out', 'Dedicated support team'],
    available: true
  }
];

const PrivateOfficesServicePage: React.FC = () => {
  const [selectedOffice, setSelectedOffice] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { trackEvent } = useAnalytics();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    teamSize: '',
    preferredLocation: '',
    message: ''
  });

  // Track page view
  React.useEffect(() => {
    trackEvent('view_private_offices', {
      page: '/services/private-offices',
      timestamp: new Date().toISOString()
    });
  }, [trackEvent]);

  const handleTourRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const office = officeInventory.find(o => o.id === selectedOffice);
      const notes = `Office: ${office?.name || 'General inquiry'}, Team Size: ${formData.teamSize}, Location: ${formData.preferredLocation}, Message: ${formData.message}`;
      
      const { error } = await supabase
        .from('marketing_leads')
        .insert({
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          source: 'private_office_tour',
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
          company: formData.company,
          source: 'private_office_tour',
          notes
        }
      });

      trackEvent('submit_private_office_tour', {
        office: selectedOffice,
        teamSize: formData.teamSize,
        location: formData.preferredLocation,
        timestamp: new Date().toISOString()
      });

      toast.success('Tour request submitted!', {
        description: 'Our team will contact you within 24 hours to schedule your visit.'
      });

      setIsDialogOpen(false);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        company: '',
        teamSize: '',
        preferredLocation: '',
        message: ''
      });
    } catch (error) {
      console.error('Tour request error:', error);
      toast.error('Failed to submit request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openTourDialog = (officeId: string) => {
    setSelectedOffice(officeId);
    setIsDialogOpen(true);
    trackEvent('click_private_office_tour', {
      office: officeId,
      timestamp: new Date().toISOString()
    });
  };

  return (
    <>
      <Helmet>
        <title>Private Offices Lagos | Premium Office Space for Rent | WorkCentral</title>
        <meta 
          name="description" 
          content="Rent fully-furnished private offices in Lagos. Executive suites, team offices & enterprise floors in Surulere & Ilupeju. Book a tour today!" 
        />
        <meta 
          name="keywords" 
          content="private office lagos, office space for rent, serviced office, executive suite, team office, enterprise office, coworking space lagos" 
        />
      </Helmet>

      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary/10 via-primary/5 to-background pt-24 pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <Badge className="mb-4" variant="secondary">Premium Workspaces</Badge>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Private Offices That <span className="text-primary">Grow With You</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Fully-furnished, move-in ready office spaces in Lagos's prime business districts. 
                From solo entrepreneurs to enterprise teams.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" onClick={() => openTourDialog('general')}>
                  <Calendar className="mr-2 h-5 w-5" />
                  Book a Tour
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="#offices">View Available Offices</a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Strip */}
        <section className="py-8 bg-muted/30 border-y">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap justify-center gap-8 text-sm">
              <div className="flex items-center gap-2">
                <Wifi className="h-5 w-5 text-primary" />
                <span>High-Speed Internet</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                <span>24/7 Security</span>
              </div>
              <div className="flex items-center gap-2">
                <Coffee className="h-5 w-5 text-primary" />
                <span>Coffee & Refreshments</span>
              </div>
              <div className="flex items-center gap-2">
                <Car className="h-5 w-5 text-primary" />
                <span>Parking Available</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <span>Meeting Rooms</span>
              </div>
            </div>
          </div>
        </section>

        {/* Office Inventory */}
        <section id="offices" className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Available Private Offices</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Choose from our range of fully-serviced office spaces. All prices include utilities, 
                maintenance, and access to shared amenities.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {officeInventory.map((office) => (
                <Card key={office.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-video bg-muted relative">
                    <img 
                      src={office.image} 
                      alt={office.name}
                      className="w-full h-full object-cover"
                    />
                    {office.available && (
                      <Badge className="absolute top-4 right-4 bg-green-500">Available</Badge>
                    )}
                  </div>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-xl">{office.name}</CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <MapPin className="h-4 w-4" />
                          {office.location}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Users className="h-4 w-4" />
                          {office.capacity}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary mb-4">
                      {office.priceRange}
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-medium mb-2">Amenities</h4>
                        <div className="flex flex-wrap gap-2">
                          {office.amenities.map((amenity) => (
                            <Badge key={amenity} variant="outline" className="text-xs">
                              {amenity}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-medium mb-2">Features</h4>
                        <ul className="space-y-1">
                          {office.features.map((feature) => (
                            <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Check className="h-4 w-4 text-green-500" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="gap-2">
                    <Button className="flex-1" onClick={() => openTourDialog(office.id)}>
                      Book a Tour
                    </Button>
                    <Button variant="outline" className="flex-1" onClick={() => openTourDialog(office.id)}>
                      Request Quote
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Why Choose WorkCentral Private Offices</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building2 className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Prime Locations</h3>
                <p className="text-muted-foreground">
                  Strategic addresses across our Lagos hubs in Surulere and Ilupeju.
                </p>
              </div>
              
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Flexible Terms</h3>
                <p className="text-muted-foreground">
                  No long-term commitments. Scale up or down as your business needs change.
                </p>
              </div>
              
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Full Service</h3>
                <p className="text-muted-foreground">
                  Reception, cleaning, IT support, and administrative services included.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Find Your Perfect Office?</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Schedule a tour today and experience our premium workspaces firsthand.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" onClick={() => openTourDialog('general')}>
                <Calendar className="mr-2 h-5 w-5" />
                Schedule Tour
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground hover:bg-primary-foreground/10" asChild>
                <a href="tel:+2347043303377">
                  <Phone className="mr-2 h-5 w-5" />
                  Call Us Now
                </a>
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* Tour Request Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Request a Tour</DialogTitle>
            <DialogDescription>
              Fill out the form below and our team will contact you within 24 hours.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleTourRequest} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="company">Company Name</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="teamSize">Team Size</Label>
              <Select value={formData.teamSize} onValueChange={(v) => setFormData({ ...formData, teamSize: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select team size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-2">1-2 people</SelectItem>
                  <SelectItem value="3-5">3-5 people</SelectItem>
                  <SelectItem value="6-10">6-10 people</SelectItem>
                  <SelectItem value="11-20">11-20 people</SelectItem>
                  <SelectItem value="20+">20+ people</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="preferredLocation">Preferred Location</Label>
              <Select value={formData.preferredLocation} onValueChange={(v) => setFormData({ ...formData, preferredLocation: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="alaka">Alaka Estate Hub (HQ), Surulere</SelectItem>
                  <SelectItem value="ogunlana">Ogunlana Drive Hub, Surulere</SelectItem>
                  <SelectItem value="ilupeju">Ilupeju Hub</SelectItem>
                  <SelectItem value="flexible">Flexible</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="message">Additional Notes</Label>
              <Textarea
                id="message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Tell us about your requirements..."
                rows={3}
              />
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Request Tour'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PrivateOfficesServicePage;