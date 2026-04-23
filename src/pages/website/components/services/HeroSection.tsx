
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from '@/hooks/useAuth';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  Building2, 
  Globe, 
  Briefcase,
  CheckCircle,
  Star,
  Award,
  TrendingUp,
  Clock,
  Zap,
  MapPin,
  Layers
} from 'lucide-react';
import { useUserDashboardPath } from '@/hooks/useUserDashboardPath';

const valueProps = [
  {
    title: 'Book in Minutes',
    description: 'Instant online booking for any workspace — no calls, no waiting',
    icon: Zap,
  },
  {
    title: 'Flexible Terms',
    description: 'Daily, monthly, or annual plans — no lock-in contracts',
    icon: Clock,
  },
  {
    title: 'Premium Locations',
    description: 'Lagos Island, Ikeja, Ilupeju, Abuja & expanding',
    icon: MapPin,
  },
  {
    title: 'All-in-One Platform',
    description: 'Workspace, tools, recruitment & training in one place',
    icon: Layers,
  },
];

const stats = [
  { value: '2,500+', label: 'Businesses Served', icon: Building2 },
  { value: '98%', label: 'Client Satisfaction', icon: TrendingUp },
  { value: '5+', label: 'Premium Locations', icon: Globe },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.2 }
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

const cardVariants = {
  hidden: { opacity: 0, x: 40 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
  }
};

const HeroSection: React.FC = () => {
  const { user } = useAuth();
  const dashboardPath = useUserDashboardPath();
  const isAuthed = !!user;

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 z-0 bg-foreground">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_20%_40%,hsl(var(--primary)/0.12),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_60%,hsl(var(--secondary)/0.08),transparent)]" />
      </div>

      {/* Animated Background Orbs */}
      <div className="absolute inset-0 overflow-hidden z-[1]">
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
      </div>

      {/* Floating Glassmorphic — Rating (top right) */}
      <motion.div 
        className="absolute top-24 right-8 hidden lg:block z-20"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.2, duration: 0.8 }}
      >
        <div className="bg-background/10 backdrop-blur-xl border border-background/20 rounded-2xl p-4 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-primary-foreground border-2 border-background/20">
                  {String.fromCharCode(65 + i)}
                </div>
              ))}
            </div>
            <div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-primary text-primary" />
                ))}
              </div>
              <span className="text-xs text-background/80">500+ Reviews</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating Glassmorphic — Award (bottom left) */}
      <motion.div 
        className="absolute bottom-8 left-8 hidden lg:block z-20"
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

      {/* Main Content — Two Column */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-screen py-24">
          {/* Left — Copy */}
          <motion.div
            className="space-y-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Award Badge */}
            <motion.div variants={itemVariants}>
              <span className="inline-flex items-center gap-2 bg-warning/20 backdrop-blur-sm border border-warning/30 rounded-full px-4 py-2 text-sm font-medium text-background">
                <Award className="h-4 w-4 text-warning" />
                Workspace Solutions Company of the Year 2026
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1 
              variants={itemVariants}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight text-background"
            >
              Your Business Deserves{' '}
              <span className="bg-gradient-to-r from-primary via-primary to-secondary bg-clip-text text-transparent">
                World-Class
              </span>
              {' '}Infrastructure
            </motion.h1>

            {/* Subtitle */}
            <motion.p 
              variants={itemVariants}
              className="text-lg sm:text-xl md:text-2xl text-background/85 max-w-xl leading-relaxed"
            >
              Premium workspaces, professional business tools, expert training — 
              everything you need to launch, operate, and scale successfully in Nigeria.
            </motion.p>

            {/* Stats Row */}
            <motion.div 
              variants={itemVariants}
              className="grid grid-cols-3 gap-4"
            >
              {stats.map((stat, index) => (
                <div 
                  key={index} 
                  className="bg-background/10 backdrop-blur-md border border-background/20 rounded-2xl p-4 hover:bg-background/20 hover:scale-105 transition-all duration-300 text-center"
                >
                  <stat.icon className="h-4 w-4 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-background">{stat.value}</div>
                  <div className="text-xs text-background/70">{stat.label}</div>
                </div>
              ))}
            </motion.div>

            {/* CTAs */}
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground hover:from-primary/90 hover:to-primary text-lg px-8 py-6 font-semibold shadow-2xl hover:shadow-primary/25 transition-all duration-300 hover:scale-105 group" 
                asChild
              >
                <Link to={isAuthed ? '/app/my-services' : '/spaces'}>
                  {isAuthed ? 'Go to My Services' : 'Explore Workspaces'}
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              
              <Button 
                size="lg" 
                variant="outline"
                className="bg-background/10 backdrop-blur-md border-2 border-background/30 text-background hover:bg-background/20 text-lg px-8 py-6 font-semibold transition-all duration-300 hover:scale-105" 
                asChild
              >
                <Link to="/book">
                  <Briefcase className="mr-2 h-5 w-5" />
                  Book Consultation
                </Link>
              </Button>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div 
              variants={itemVariants}
              className="flex flex-wrap items-center gap-5 text-sm text-background/70"
            >
              {['No Setup Fees', 'Same-Day Booking', '24/7 Support', 'Award-Winning Service'].map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-secondary" />
                  <span>{item}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right — Value Proposition Cards */}
          <motion.div
            className="hidden lg:flex flex-col gap-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {valueProps.map((prop, index) => (
              <motion.div key={index} variants={cardVariants}>
                <div className="bg-background/10 backdrop-blur-md border border-background/15 hover:bg-background/15 hover:border-primary/30 shadow-lg hover:shadow-2xl transition-all duration-400 hover:-translate-y-0.5 rounded-2xl flex items-center gap-4 p-6 group">
                  <div className="p-3 rounded-xl bg-primary/15 group-hover:bg-primary/25 transition-colors shrink-0">
                    <prop.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-background group-hover:text-primary transition-colors">
                      {prop.title}
                    </h3>
                    <p className="text-sm text-background/70">{prop.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Floating accent orbs */}
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-xl hidden xl:block" />
            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gradient-to-br from-secondary/20 to-primary/20 rounded-full blur-xl hidden xl:block" />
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
  );
};

export default HeroSection;
