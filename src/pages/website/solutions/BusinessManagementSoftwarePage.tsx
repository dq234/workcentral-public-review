import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, Users, Calendar, Receipt, FileText, Shield, 
  BarChart3, Clock, CheckCircle2, ArrowRight, Star, Zap,
  CreditCard, UserCheck, Settings, Globe, Briefcase,
  Target, TrendingUp, Layers, PlayCircle, Award
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { trackEvent } from '@/lib/analytics';
import { useAuth } from '@/hooks/useAuth';
import { useUserDashboardPath } from '@/hooks/useUserDashboardPath';
import { Link } from 'react-router-dom';
import { useTypewriter } from '@/hooks/useTypewriter';

const features = [
  {
    icon: Calendar,
    title: 'Room & Desk Booking',
    description: 'Self-service booking for meeting rooms, training spaces, and hot desks with real-time availability.'
  },
  {
    icon: Receipt,
    title: 'Invoicing & Payments',
    description: 'Automated billing, invoice generation, and integrated payment processing with Paystack.'
  },
  {
    icon: UserCheck,
    title: 'Visitor Management',
    description: 'Digital check-in, visitor passes, and host notifications for a professional front desk experience.'
  },
  {
    icon: Users,
    title: 'HR & Team Management',
    description: 'Employee records, leave management, attendance tracking, and organizational charts.'
  },
  {
    icon: FileText,
    title: 'Document Management',
    description: 'Secure storage, sharing, and version control for all your business documents.'
  },
  {
    icon: BarChart3,
    title: 'Analytics & Reports',
    description: 'Real-time dashboards, custom reports, and AI-powered business insights.'
  },
  {
    icon: Shield,
    title: 'Approvals & Workflows',
    description: 'Configurable approval chains for purchases, expenses, and operational requests.'
  },
  {
    icon: Globe,
    title: 'CRM & Contacts',
    description: 'Customer relationship management, lead tracking, and communication history.'
  }
];

const plans = [
  {
    name: 'Starter',
    price: '₦25,000',
    period: '/month',
    description: 'Perfect for small teams and startups',
    features: ['Up to 10 users', 'Room booking', 'Basic invoicing', 'Visitor management', 'Email support'],
    highlighted: false
  },
  {
    name: 'Professional',
    price: '₦75,000',
    period: '/month',
    description: 'For growing businesses',
    features: ['Up to 50 users', 'All Starter features', 'HR management', 'Document storage', 'Analytics dashboard', 'Priority support'],
    highlighted: true
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For large organizations',
    features: ['Unlimited users', 'All Professional features', 'Custom integrations', 'Dedicated account manager', 'SLA guarantee', 'On-premise option'],
    highlighted: false
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  }
};

const BusinessManagementSoftwarePage: React.FC = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestType, setRequestType] = useState<'demo' | 'trial'>('demo');
  const { user } = useAuth();
  const dashboardPath = useUserDashboardPath();
  const { displayText } = useTypewriter({
    texts: ['Manage Your Entire Business', 'CRM, HRM & Project Tools', 'All-in-One Business Platform', 'Built for Nigerian Businesses']
  });
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    teamSize: ''
  });

  React.useEffect(() => {
    trackEvent('view_bizavest_upsell', {
      page: '/solutions/business-management-software',
      timestamp: new Date().toISOString()
    });
  }, [trackEvent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const notes = `Team Size: ${formData.teamSize}, Request Type: ${requestType}`;
      
      const { error } = await supabase
        .from('marketing_leads')
        .insert({
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          source: `bizavest_${requestType}`,
          status: 'new',
          notes
        });

      if (error) throw error;

      await supabase.functions.invoke('send-lead-notification', {
        body: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          source: `bizavest_${requestType}`,
          notes
        }
      });

      trackEvent('submit_bizavest_lead', {
        requestType,
        teamSize: formData.teamSize,
        timestamp: new Date().toISOString()
      });

      toast.success(
        requestType === 'trial' 
          ? 'Trial request received!' 
          : 'Demo request submitted!',
        { description: 'Our team will be in touch within 24 hours.' }
      );

      setIsDialogOpen(false);
      setFormData({ firstName: '', lastName: '', email: '', phone: '', company: '', teamSize: '' });
    } catch (error) {
      console.error('Bizavest lead error:', error);
      toast.error('Failed to submit request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDialog = (type: 'demo' | 'trial') => {
    setRequestType(type);
    setIsDialogOpen(true);
    trackEvent('click_bizavest_cta', { type, timestamp: new Date().toISOString() });
  };

  return (
    <>
      <Helmet>
        <title>Business Tools - CRM, HRM & Project Management | WorkCentral</title>
        <meta 
          name="description" 
          content="All-in-one business management software. Manage bookings, invoicing, HR, documents & more. Built for Nigerian businesses. Start your free trial today." 
        />
        <meta 
          name="keywords" 
          content="business management software, ERP Nigeria, invoicing software, HR software, CRM, project management, booking system, workspace management" 
        />
      </Helmet>

      <div className="min-h-screen">
        {/* ═══════════════════════════════════════════════════
            HERO — Premium glassmorphic design
        ═══════════════════════════════════════════════════ */}
        <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-br from-foreground via-foreground/95 to-foreground/85">
          {/* Animated Background Orbs */}
          <div className="absolute inset-0 overflow-hidden z-0">
            <motion.div 
              className="absolute -top-40 -right-40 w-96 h-96 bg-primary/15 rounded-full blur-3xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div 
              className="absolute -bottom-40 -left-40 w-96 h-96 bg-secondary/10 rounded-full blur-3xl"
              animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.3, 0.5] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div 
              className="absolute top-1/3 right-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl"
              animate={{ y: [0, -30, 0], opacity: [0.2, 0.4, 0.2] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>

          {/* Floating Glassmorphic — Rating */}
          <motion.div 
            className="absolute top-24 right-8 hidden lg:block z-20"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
          >
            <div className="bg-background/10 backdrop-blur-xl border border-background/20 rounded-2xl p-4 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-primary text-primary" />
                  ))}
                </div>
                <div>
                  <span className="text-sm font-semibold text-background">4.8/5</span>
                  <span className="text-xs text-background/60 block">500+ Reviews</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Floating Glassmorphic — Award */}
          <motion.div 
            className="absolute bottom-28 left-8 hidden lg:block z-20"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.5, duration: 0.8 }}
          >
            <div className="bg-background/10 backdrop-blur-xl border border-background/20 rounded-2xl p-4 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-warning/20 flex items-center justify-center">
                  <Award className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-background block">Company of the Year</span>
                  <span className="text-xs text-background/60">West Africa 2026</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Floating Glassmorphic — Savings */}
          <motion.div 
            className="absolute top-1/2 right-6 hidden xl:block z-20"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.8, duration: 0.8 }}
          >
            <div className="bg-background/10 backdrop-blur-xl border border-background/20 rounded-2xl p-3 shadow-2xl">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-secondary" />
                <span className="text-xs font-medium text-background/90">Save 10+ hrs/week</span>
              </div>
            </div>
          </motion.div>

          {/* Main Content */}
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[80vh] py-20">
              {/* Left — Copy */}
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                <motion.div variants={itemVariants} className="mb-4">
                  <span className="inline-flex items-center gap-2 bg-background/10 backdrop-blur-sm border border-background/20 rounded-full px-4 py-2 text-sm font-medium text-background/80">
                    <Briefcase className="h-3.5 w-3.5" />
                    Powered by Bizavest
                  </span>
                </motion.div>
                
                <motion.h1 
                  variants={itemVariants}
                  className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight"
                >
                  <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                    {displayText}
                    <span className="animate-pulse text-background">|</span>
                  </span>
                </motion.h1>
                
                <motion.p 
                  variants={itemVariants}
                  className="text-xl md:text-2xl text-background/80 mb-8 max-w-xl leading-relaxed"
                >
                  CRM, HRM, invoicing, project management, bookings, and more — all in one powerful, 
                  easy-to-use platform built for Nigerian businesses.
                </motion.p>

                {/* Trust Pills */}
                <motion.div 
                  variants={itemVariants}
                  className="flex flex-wrap gap-3 mb-8"
                >
                  {[
                    { icon: CheckCircle2, label: '500+ Businesses', color: 'text-secondary' },
                    { icon: Star, label: '4.8/5 Rating', color: 'text-primary' },
                    { icon: Clock, label: 'Save 10+ hrs/week', color: 'text-background/80' },
                  ].map((pill, i) => (
                    <div key={i} className="bg-background/10 backdrop-blur-sm border border-background/20 rounded-full px-4 py-2 flex items-center gap-2">
                      <pill.icon className={`h-4 w-4 ${pill.color}`} />
                      <span className="text-sm font-medium text-background">{pill.label}</span>
                    </div>
                  ))}
                </motion.div>

                {/* CTAs */}
                <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 mb-6">
                  {user ? (
                    <Button 
                      size="lg" 
                      className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground hover:from-primary/90 hover:to-primary text-lg px-8 py-6 font-semibold shadow-2xl hover:shadow-primary/25 transition-all duration-300 hover:scale-105 group"
                      asChild
                    >
                      <Link to={dashboardPath}>
                        Go to Dashboard
                        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </Button>
                  ) : (
                    <>
                      <Button 
                        size="lg" 
                        className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground hover:from-primary/90 hover:to-primary text-lg px-8 py-6 font-semibold shadow-2xl hover:shadow-primary/25 transition-all duration-300 hover:scale-105 group"
                        onClick={() => openDialog('trial')}
                      >
                        <PlayCircle className="mr-2 h-5 w-5" />
                        Start Free Trial
                      </Button>
                      <Button 
                        size="lg" 
                        variant="outline"
                        className="bg-background/10 backdrop-blur-md border-2 border-background/30 text-background hover:bg-background/20 text-lg px-8 py-6 font-semibold transition-all duration-300 hover:scale-105"
                        onClick={() => openDialog('demo')}
                      >
                        Request Demo
                      </Button>
                    </>
                  )}
                </motion.div>

                <motion.p variants={itemVariants} className="text-sm text-background/60">
                  No credit card required • 14-day free trial • Cancel anytime
                </motion.p>
              </motion.div>

              {/* Right — Dashboard Preview Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="hidden lg:block"
              >
                <div className="relative">
                  {/* Glow behind card */}
                  <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-3xl blur-2xl opacity-50" />
                  
                  <div className="relative bg-background/10 backdrop-blur-xl rounded-3xl p-8 border border-background/20 shadow-2xl">
                    <div className="flex items-center justify-between mb-8">
                      <h4 className="text-lg font-semibold text-background">Business Dashboard</h4>
                      <span className="inline-flex items-center gap-1.5 bg-secondary/20 text-secondary text-xs font-semibold px-3 py-1 rounded-full">
                        <span className="w-1.5 h-1.5 bg-secondary rounded-full animate-pulse" />
                        Live
                      </span>
                    </div>
                    <div className="space-y-4">
                      {[
                        { icon: TrendingUp, label: 'Revenue This Month', value: '₦2.4M', color: 'text-secondary' },
                        { icon: Users, label: 'Active Clients', value: '127', color: 'text-info' },
                        { icon: Target, label: 'Tasks Completed', value: '89%', color: 'text-primary' },
                        { icon: Calendar, label: 'Bookings Today', value: '12', color: 'text-warning' },
                      ].map((row, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.8 + i * 0.15, duration: 0.5 }}
                          className="flex items-center justify-between p-4 bg-background/5 hover:bg-background/10 rounded-xl border border-background/10 transition-colors duration-300"
                        >
                          <div className="flex items-center gap-3">
                            <row.icon className={`h-5 w-5 ${row.color}`} />
                            <span className="font-medium text-background/90">{row.label}</span>
                          </div>
                          <span className={`${row.color} font-bold text-lg`}>{row.value}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <motion.div 
            className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-6 h-10 rounded-full border-2 border-background/30 flex items-start justify-center p-2">
              <motion.div 
                className="w-1 h-2 bg-background/50 rounded-full"
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          </motion.div>
        </section>

        {/* ═══════════════════════════════════════════════════
            SOCIAL PROOF BAR
        ═══════════════════════════════════════════════════ */}
        <section className="py-8 bg-muted/30 border-b border-border/50">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground">
              {[
                { icon: CheckCircle2, label: '500+ Businesses Trust Us', color: 'text-secondary' },
                { icon: Star, label: '4.8/5 Customer Rating', color: 'text-warning' },
                { icon: Clock, label: 'Save 10+ Hours Weekly', color: 'text-primary' },
                { icon: CreditCard, label: 'Paystack Integrated', color: 'text-primary' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <item.icon className={`h-5 w-5 ${item.color}`} />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════
            FEATURES GRID
        ═══════════════════════════════════════════════════ */}
        <section className="py-24 bg-gradient-to-b from-background via-muted/20 to-background">
          <div className="container mx-auto px-4">
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
                <Layers className="h-4 w-4" />
                All-in-One Platform
              </span>
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Everything You Need to Run Your Business
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                One platform, endless possibilities. Streamline operations and focus on what matters most.
              </p>
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {features.map((feature, index) => (
                <motion.div key={feature.title} variants={itemVariants}>
                  <Card className="group relative bg-card rounded-2xl border border-border/50 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 hover:-translate-y-2 h-full">
                    <CardContent className="pt-8 pb-6 px-6">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center mb-5 group-hover:from-primary/20 group-hover:to-secondary/20 group-hover:scale-110 transition-all duration-300">
                        <feature.icon className="h-7 w-7 text-primary" />
                      </div>
                      <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════
            PRICING
        ═══════════════════════════════════════════════════ */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="inline-flex items-center gap-2 bg-secondary/10 text-secondary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
                Simple Pricing
              </span>
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Simple, Transparent Pricing
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Choose the plan that fits your business. All plans include free setup and training.
              </p>
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {plans.map((plan) => (
                <motion.div key={plan.name} variants={itemVariants}>
                  <Card 
                    className={`relative h-full rounded-3xl transition-all duration-300 hover:shadow-xl ${
                      plan.highlighted 
                        ? 'border-primary/50 shadow-lg shadow-primary/10 scale-105 bg-gradient-to-b from-primary/5 to-background' 
                        : 'border-border/50 hover:border-primary/30'
                    }`}
                  >
                    {plan.highlighted && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                        <span className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground text-xs font-semibold px-4 py-1.5 rounded-full">
                          Most Popular
                        </span>
                      </div>
                    )}
                    <CardHeader className="pb-4">
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                      <CardDescription>{plan.description}</CardDescription>
                      <div className="pt-4">
                        <span className="text-4xl font-bold">{plan.price}</span>
                        <span className="text-muted-foreground">{plan.period}</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-secondary flex-shrink-0" />
                            <span className="text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        className={`w-full font-semibold ${
                          plan.highlighted 
                            ? 'bg-gradient-to-r from-primary to-primary/90 text-primary-foreground hover:shadow-lg' 
                            : ''
                        }`}
                        variant={plan.highlighted ? 'default' : 'outline'}
                        onClick={() => openDialog(plan.name === 'Enterprise' ? 'demo' : 'trial')}
                      >
                        {plan.name === 'Enterprise' ? 'Contact Sales' : 'Start Free Trial'}
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════
            CTA — Premium gradient
        ═══════════════════════════════════════════════════ */}
        <section className="py-24 bg-gradient-to-br from-primary via-primary/95 to-primary/90 relative overflow-hidden">
          {/* Background orbs */}
          <div className="absolute inset-0">
            <motion.div 
              className="absolute top-10 left-10 w-40 h-40 bg-background/10 rounded-full blur-2xl"
              animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
              transition={{ duration: 6, repeat: Infinity }}
            />
            <motion.div 
              className="absolute bottom-10 right-10 w-60 h-60 bg-background/10 rounded-full blur-3xl"
              animate={{ scale: [1.3, 1, 1.3], opacity: [0.4, 0.2, 0.4] }}
              transition={{ duration: 6, repeat: Infinity }}
            />
          </div>

          <div className="container mx-auto px-4 text-center relative z-10">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="max-w-3xl mx-auto"
            >
              <h2 className="text-4xl md:text-6xl font-bold mb-6 text-primary-foreground leading-tight">
                Ready to Transform{' '}
                <span className="block">Your Business?</span>
              </h2>
              <p className="text-xl md:text-2xl text-primary-foreground/80 mb-10 leading-relaxed">
                Join hundreds of Nigerian businesses already streamlining their operations 
                with West Africa's award-winning platform.
              </p>

              <div className="flex flex-wrap justify-center gap-4 mb-10">
                {['No setup fees', 'Free onboarding', '14-day trial', 'Cancel anytime'].map((item, i) => (
                  <motion.div 
                    key={i}
                    className="flex items-center gap-2 bg-background/10 backdrop-blur-sm px-4 py-2 rounded-full"
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <CheckCircle2 className="h-4 w-4 text-secondary" />
                    <span className="text-sm font-medium text-primary-foreground">{item}</span>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  size="lg"
                  className="bg-foreground text-background hover:bg-foreground/90 text-lg px-10 py-6 font-semibold shadow-2xl transition-all duration-300 hover:scale-105 group"
                  onClick={() => openDialog('trial')}
                >
                  Start Your Free Trial
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="border-2 border-primary-foreground/30 bg-background/10 backdrop-blur-sm text-primary-foreground hover:bg-background/20 text-lg px-10 py-6 font-semibold transition-all duration-300 hover:scale-105"
                  onClick={() => openDialog('demo')}
                >
                  Schedule a Demo
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      </div>

      {/* Lead Capture Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {requestType === 'trial' ? 'Start Your Free Trial' : 'Request a Demo'}
            </DialogTitle>
            <DialogDescription>
              {requestType === 'trial' 
                ? 'Get instant access for 14 days. No credit card required.'
                : 'Schedule a personalized demo with our product specialist.'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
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
              <Label htmlFor="email">Work Email *</Label>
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
              <Label htmlFor="company">Company Name *</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="teamSize">Team Size</Label>
              <Input
                id="teamSize"
                placeholder="e.g., 10-50"
                value={formData.teamSize}
                onChange={(e) => setFormData({ ...formData, teamSize: e.target.value })}
              />
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting 
                ? 'Submitting...' 
                : requestType === 'trial' 
                  ? 'Start Free Trial' 
                  : 'Request Demo'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BusinessManagementSoftwarePage;
