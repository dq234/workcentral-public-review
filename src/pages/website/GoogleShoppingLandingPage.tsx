
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Phone, MapPin, Star, Clock, Users, Building2,
  FileText, MessageCircle, CheckCircle2, Zap, TrendingUp, Globe,
  CheckCircle, Shield, Mail, Headphones, Wifi
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const services = [
  {
    id: 'virtual-office',
    title: 'Virtual Office',
    subtitle: 'Lagos Business Address',
    description: 'Professional Lagos business address with mail handling, call answering, and meeting room access.',
    plans: [
      { name: 'Basic', price: '₦34,999', unit: '/mo' },
      { name: 'Standard', price: '₦71,710', unit: '/mo', popular: true },
      { name: 'Premium', price: '₦87,199', unit: '/mo' },
    ],
    icon: Building2,
    ctaLink: '/services/virtual-office',
    ctaText: 'Get Your Virtual Office',
    features: ['Business Address', 'Mail Handling', 'Call Answering', 'Meeting Room Access'],
    gradient: 'from-yellow-500/10 to-primary/10',
    highlight: 'Most Popular',
  },
  {
    id: 'meeting-rooms',
    title: 'Meeting & Training Rooms',
    subtitle: 'Book by the Hour',
    description: 'Professional spaces in Surulere, Lagos with AV equipment, WiFi, and refreshments included.',
    plans: [
      { name: 'Raising Star (6 pax)', price: '₦15,000', unit: '/hr' },
      { name: 'Start Up (12 pax)', price: '₦30,000', unit: '/hr' },
      { name: 'Knowledge (25 pax)', price: '₦40,000', unit: '/hr' },
    ],
    icon: Users,
    ctaLink: '/services/meeting-training-rooms',
    ctaText: 'Book a Meeting Room',
    features: ['AV Equipment', 'High-Speed WiFi', 'Refreshments', 'Flexible Hours'],
    gradient: 'from-green-500/10 to-secondary/10',
    highlight: null,
  },
  {
    id: 'company-registration',
    title: 'Company Registration',
    subtitle: 'CAC & Compliance',
    description: 'Complete Nigeria business registration — name reservation, incorporation, TIN, and compliance.',
    plans: [
      { name: 'Full Service', price: '₦75,000', unit: '', popular: true },
    ],
    icon: FileText,
    ctaLink: '/services/business-setup',
    ctaText: 'Register Your Business',
    features: ['Name Reservation', 'CAC Filing', 'TIN Registration', 'Compliance Setup'],
    gradient: 'from-blue-500/10 to-primary/10',
    highlight: null,
  },
  {
    id: 'coworking',
    title: 'Coworking Space',
    subtitle: 'Flexible Day Passes',
    description: 'Modern coworking in Surulere with high-speed internet, printing, and networking opportunities.',
    plans: [
      { name: 'Day Pass', price: '₦3,000', unit: '/day', popular: true },
    ],
    icon: Zap,
    ctaLink: '/services/meeting-training-rooms',
    ctaText: 'Get a Day Pass',
    features: ['High-Speed Internet', 'Printing', 'Networking', 'Refreshments'],
    gradient: 'from-purple-500/10 to-primary/10',
    highlight: 'Best Value',
  },
];

const quickStats = [
  { number: '2,500+', label: 'Businesses Hosted', icon: Building2 },
  { number: '98%', label: 'Client Satisfaction', icon: TrendingUp },
  { number: '5+', label: 'Premium Locations', icon: Globe },
];

const whyWorkCentral = [
  {
    icon: Shield,
    title: '24hr Setup Guaranteed',
    description: 'Your virtual office is ready within 24 hours of signing up.',
  },
  {
    icon: Mail,
    title: 'Professional Mail Handling',
    description: 'Receive, scan, and forward business mail with digital notifications.',
  },
  {
    icon: Headphones,
    title: 'Dedicated Reception',
    description: 'Professional call answering in your company name.',
  },
  {
    icon: Wifi,
    title: 'Modern Facilities',
    description: 'High-speed WiFi, AV equipment, and refreshments in all locations.',
  },
];

const GoogleShoppingLandingPage: React.FC = () => {
  const whatsappUrl = 'https://wa.me/2347043303377?text=Hi%20WorkCentral%2C%20I%20found%20you%20on%20Google%20and%20I%27m%20interested%20in%20your%20services.';

  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const rotatingTexts = [
    'Set Up Your Business',
    'Get a Lagos Address',
    'Book Meeting Rooms',
    'Register Your Company',
  ];

  useEffect(() => {
    const currentText = rotatingTexts[currentTextIndex];
    let timeout: NodeJS.Timeout;
    if (isTyping) {
      if (displayText.length < currentText.length) {
        timeout = setTimeout(() => {
          setDisplayText(currentText.slice(0, displayText.length + 1));
        }, 80);
      } else {
        timeout = setTimeout(() => setIsTyping(false), 2000);
      }
    } else {
      if (displayText.length > 0) {
        timeout = setTimeout(() => {
          setDisplayText(displayText.slice(0, -1));
        }, 40);
      } else {
        setCurrentTextIndex((prev) => (prev + 1) % rotatingTexts.length);
        setIsTyping(true);
      }
    }
    return () => clearTimeout(timeout);
  }, [displayText, isTyping, currentTextIndex]);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Business Services in Lagos | Virtual Office, Meeting Rooms & Company Registration — WorkCentral</title>
        <meta name="description" content="Professional business address from ₦34,999/mo, meeting rooms from ₦15,000/hr, and CAC company registration from ₦75,000. Trusted by 500+ businesses in Lagos, Nigeria." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://workcentral.io/offers" />
      </Helmet>

      {/* ─── HERO — Two-Column, Homepage-Style ─── */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        {/* Animated BG orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-float" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl animate-pulse-soft" />
        </div>

        {/* Floating trust badges */}
        <div className="absolute top-20 right-10 hidden lg:block animate-float">
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-sm font-medium">4.9/5 Rating</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="absolute bottom-24 left-10 hidden lg:block animate-float" style={{ animationDelay: '1s' }}>
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-secondary" />
                <span className="text-sm font-medium">Fully Registered</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center py-16 md:py-20">
            {/* Left — Headlines, Stats, CTAs */}
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-4">
                <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/15">
                  Trusted by 2,500+ Nigerian Businesses
                </Badge>
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight">
                  <span className="text-gradient bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                    {displayText}
                    <span className="animate-pulse">|</span>
                  </span>
                </h1>
                <p className="text-lg sm:text-xl text-muted-foreground max-w-xl leading-relaxed">
                  Virtual office addresses, meeting rooms, company registration, and coworking — 
                  everything you need to launch and grow your business in Nigeria.
                </p>
              </div>

              {/* Quick Stats row */}
              <div className="grid grid-cols-3 gap-4 animate-fade-in" style={{ animationDelay: '200ms' }}>
                {quickStats.map((stat, i) => (
                  <Card key={i} className="premium-card border-0 hover:shadow-xl transition-all duration-300">
                    <CardContent className="p-4 text-center">
                      <div className="flex items-center justify-center mb-2 text-primary">
                        <stat.icon className="h-4 w-4" />
                      </div>
                      <div className="text-2xl font-bold text-primary">{stat.number}</div>
                      <div className="text-xs text-muted-foreground">{stat.label}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 animate-fade-in" style={{ animationDelay: '400ms' }}>
                <Button size="lg" className="premium-button group" asChild>
                  <Link to="/services">
                    Explore All Services
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="border-primary/20 hover:bg-primary/5" asChild>
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="mr-2 h-5 w-5" /> Chat on WhatsApp
                  </a>
                </Button>
              </div>
            </div>

            {/* Right — Featured service cards (compact) */}
            <div className="relative animate-fade-in" style={{ animationDelay: '600ms' }}>
              <div className="grid gap-4 max-w-md mx-auto lg:max-w-none">
                {services.slice(0, 4).map((service, index) => (
                  <Link key={service.id} to={service.ctaLink} className="block group">
                    <Card className={`premium-card border-0 hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 bg-gradient-to-br ${service.gradient} backdrop-blur-sm`}>
                      <CardContent className="p-5">
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors shrink-0">
                            <service.icon className="h-6 w-6 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">{service.title}</h3>
                              {service.highlight && (
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary border-primary/20 shrink-0">
                                  {service.highlight}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{service.subtitle}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-lg font-bold text-primary">{service.plans[0].price}</p>
                            <p className="text-xs text-muted-foreground">{service.plans[0].unit || 'one-time'}</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>

              {/* Floating decorative orbs */}
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-xl animate-float hidden lg:block" />
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gradient-to-br from-secondary/20 to-primary/20 rounded-full blur-xl animate-float hidden lg:block" style={{ animationDelay: '3s' }} />
            </div>
          </div>
        </div>
      </section>

      {/* ─── SERVICE CARDS — Detailed Pricing Section ─── */}
      <section className="relative bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="text-center mb-14">
            <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/15">
              Transparent Pricing
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Our Services & Pricing
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              No hidden fees. Choose what fits your business and get started today.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {services.map((service) => (
              <Card 
                key={service.id} 
                className={`premium-card border-0 overflow-hidden group hover:shadow-2xl transition-all duration-500 bg-gradient-to-br ${service.gradient}`}
              >
                <CardContent className="p-0">
                  {/* Card Header */}
                  <div className="p-6 pb-4">
                    <div className="flex items-start gap-4 mb-5">
                      <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/15 transition-colors">
                        <service.icon className="h-7 w-7 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-xl font-bold text-foreground">{service.title}</h3>
                          {service.highlight && (
                            <Badge className="bg-primary text-primary-foreground text-[10px] px-2 py-0">
                              {service.highlight}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{service.description}</p>
                      </div>
                    </div>

                    {/* Pricing pills */}
                    <div className="flex flex-wrap gap-2 mb-5">
                      {service.plans.map((plan) => (
                        <div
                          key={plan.name}
                          className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                            plan.popular
                              ? 'bg-primary/15 text-primary border border-primary/25 shadow-sm'
                              : 'bg-background/80 text-foreground border border-border/50'
                          }`}
                        >
                          <span className="text-muted-foreground">{plan.name}:</span>{' '}
                          <span className="font-bold text-lg">{plan.price}</span>
                          {plan.unit && <span className="text-xs text-muted-foreground ml-0.5">{plan.unit}</span>}
                        </div>
                      ))}
                    </div>

                    {/* Features */}
                    <div className="grid grid-cols-2 gap-2 mb-6">
                      {service.features.map((f) => (
                        <div key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-secondary shrink-0" />
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer CTAs */}
                  <div className="px-6 pb-6 flex gap-3">
                    <Button className="flex-1 premium-button group/btn" asChild>
                      <Link to={service.ctaLink}>
                        {service.ctaText}
                        <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </Button>
                    <Button variant="outline" size="icon" className="border-primary/20 hover:bg-primary/5 shrink-0" asChild>
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat about this service on WhatsApp">
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ─── WHY WORKCENTRAL — Value Props ─── */}
      <section className="border-t border-border/50">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Why 2,500+ Businesses Choose WorkCentral
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              We combine professional credibility with operational flexibility.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {whyWorkCentral.map((item, i) => (
              <Card key={i} className="premium-card border-0 text-center group hover:shadow-2xl transition-all duration-500">
                <CardContent className="p-6">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 group-hover:bg-primary/15 flex items-center justify-center mx-auto mb-4 transition-colors">
                    <item.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ─── LOCATIONS — Contact Strip ─── */}
      <section className="bg-gradient-to-b from-muted/30 to-muted/60 border-t border-border/50">
        <div className="container mx-auto px-4 py-16 md:py-20">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">Visit Us or Get in Touch</h2>
              <p className="text-muted-foreground">Three convenient locations across Lagos</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { name: 'Alaka Estate HQ', address: '#5 Alhaji Tokan St, Alaka Estate, Surulere', badge: 'Headquarters' },
                { name: 'Ogunlana Drive', address: '8 Ayinde Giwa St, Off Ogunlana Drive, Surulere', badge: null },
                { name: 'Ilupeju Hub', address: '9B Tinubu Road, Ilupeju, Lagos', badge: null },
              ].map((loc) => (
                <Card key={loc.name} className="premium-card border-0 hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-5">
                    <div className="flex gap-3 items-start">
                      <div className="p-2.5 rounded-xl bg-primary/10 shrink-0">
                        <MapPin className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-foreground">{loc.name}</p>
                          {loc.badge && (
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary border-primary/20">
                              {loc.badge}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{loc.address}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-10">
              <a href="tel:+2347043303377" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <Phone className="h-4 w-4" /> +234 704 330 3377
              </a>
              <span className="hidden sm:inline text-border">|</span>
              <a href="mailto:bookings@workcentral.ng" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <Mail className="h-4 w-4" /> bookings@workcentral.ng
              </a>
              <span className="hidden sm:inline text-border">|</span>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" /> Mon–Fri 8am–6pm, Sat 9am–3pm
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FINAL CTA — Premium gradient section ─── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-foreground via-foreground/95 to-foreground/90 text-background">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-secondary/15 rounded-full blur-[100px]" />
        </div>
        <div className="relative container mx-auto px-4 py-20 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-background/70 mb-8 max-w-lg mx-auto text-lg">
            Join 2,500+ businesses that trust WorkCentral for their office and business setup needs in Lagos.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground group" asChild>
              <Link to="/services">
                View All Services
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-background/30 text-background hover:bg-background/10" asChild>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="mr-2 h-5 w-5" /> WhatsApp Us
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default GoogleShoppingLandingPage;
