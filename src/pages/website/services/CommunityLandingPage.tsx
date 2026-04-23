import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Header } from '@/components/website/Header';
import Footer from '@/components/layout/Footer';
import { 
  Users, 
  MessageCircle, 
  Calendar,
  Star,
  ArrowRight,
  Heart,
  TrendingUp,
  Sparkles,
  Globe,
  Shield,
  Zap,
  CheckCircle,
  Play,
  ChevronDown
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const CommunityLandingPage = () => {
  const navigate = useNavigate();

  const benefitCards = [
    {
      icon: TrendingUp,
      title: "Credibility",
      description: "Build trust and authority in your field with a dedicated space for your community to grow organically.",
      gradient: "from-primary/20 to-secondary/10",
      metrics: [
        { icon: Star, label: "4.9 average rating" },
        { icon: Users, label: "1k+ active members" }
      ]
    },
    {
      icon: Sparkles,
      title: "Organic Growth",
      description: "Watch your community flourish as members invite others and engage meaningfully with your content.",
      gradient: "from-secondary/20 to-primary/10",
      metrics: [
        { icon: TrendingUp, label: "3x member growth" },
        { icon: Heart, label: "85% retention rate" }
      ]
    },
    {
      icon: Heart,
      title: "Customer Success",
      description: "Create 24/7 peer-to-peer support, reducing support tickets while improving customer satisfaction.",
      gradient: "from-primary/10 to-secondary/20",
      metrics: [
        { icon: MessageCircle, label: "Fast responses" },
        { icon: Shield, label: "Safe spaces" }
      ]
    },
    {
      icon: Zap,
      title: "Revenue Opportunities",
      description: "Monetize your expertise through premium content, events, and exclusive member-only experiences.",
      gradient: "from-secondary/10 to-primary/20",
      metrics: [
        { icon: Calendar, label: "Events & workshops" },
        { icon: Globe, label: "Global reach" }
      ]
    }
  ];

  const features = [
    {
      category: "Everything you need",
      title: "All in one platform",
      items: [
        "Discussion forums & threads",
        "Event management & RSVPs",
        "Member directory & profiles",
        "Content library & resources",
        "Direct messaging",
        "Analytics & insights"
      ]
    }
  ];

  const advantages = [
    {
      icon: Sparkles,
      title: "A space that reflects your brand",
      description: "Customize every aspect to match your unique identity. Your community, your rules, your style."
    },
    {
      icon: Shield,
      title: "Privacy you can trust",
      description: "Enterprise-grade security keeps your conversations and member data protected at all times."
    },
    {
      icon: Globe,
      title: "Everything is in one place",
      description: "No more scattered tools. Events, discussions, resources, and member management—all unified."
    }
  ];

  const faqs = [
    {
      question: "Who can use Community Spaces?",
      answer: "Community Spaces is designed for businesses, creators, organizations, and anyone looking to build and manage thriving online communities."
    },
    {
      question: "What types of content can I host in my community?",
      answer: "You can host discussions, events, polls, resources, announcements, and much more. Our platform supports rich media including images, videos, and documents."
    },
    {
      question: "How can I moderate my community?",
      answer: "We provide comprehensive moderation tools including content approval, member roles, automated filters, and reporting systems to keep your community safe."
    },
    {
      question: "Is there a mobile app for Community Spaces?",
      answer: "Yes! Members can access your community through our mobile-optimized web app, with native apps launching later this year."
    },
    {
      question: "How does pricing work for Community Spaces?",
      answer: "We offer flexible pricing tiers based on your community size and feature needs. Start free and scale as you grow."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section - Premium & Bold */}
      <section className="relative min-h-screen flex items-center overflow-hidden pt-16">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-float" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-secondary/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl animate-pulse-soft" />
        </div>

        {/* Floating Trust Badges */}
        <div className="absolute top-24 right-8 hidden lg:block animate-float z-10">
          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                ))}
              </div>
              <span className="text-sm font-medium">Loved by 2,500+ communities</span>
            </CardContent>
          </Card>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-5xl mx-auto text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge className="mb-6 px-4 py-2 text-sm bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20 text-foreground">
                <Sparkles className="h-4 w-4 mr-2 text-primary" />
                WorkCentral Community OS
              </Badge>
            </motion.div>

            {/* Main Headline */}
            <motion.h1 
              className="heading-1 mb-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              Build and manage thriving{' '}
              <span className="relative">
                <span className="text-gradient">online communities</span>
                <svg className="absolute -bottom-2 left-0 w-full" height="8" viewBox="0 0 200 8">
                  <path 
                    d="M0 4 Q50 0, 100 4 T200 4" 
                    fill="none" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth="3"
                    className="animate-pulse-soft"
                  />
                </svg>
              </span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p 
              className="body-large max-w-3xl mx-auto mb-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              Create a space for your people. Share knowledge, drive engagement, and build lasting relationships 
              with your members—all from one powerful platform.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Button 
                size="lg" 
                className="premium-button text-lg px-8 py-6 group"
                onClick={() => navigate('/auth?mode=signup')}
              >
                Start for Free
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="text-lg px-8 py-6 border-primary/20 hover:bg-primary/5 group"
                onClick={() => navigate('/contact')}
              >
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </motion.div>

            {/* Preview Image Placeholder */}
            <motion.div
              className="relative max-w-4xl mx-auto"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <div className="premium-card rounded-2xl overflow-hidden shadow-2xl border border-primary/10">
                <div className="aspect-video bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                      <Users className="h-10 w-10 text-primary" />
                    </div>
                    <p className="text-muted-foreground">Your community dashboard preview</p>
                  </div>
                </div>
              </div>
              {/* Floating elements around preview */}
              <div className="absolute -top-4 -left-4 w-16 h-16 bg-gradient-to-br from-primary/30 to-secondary/30 rounded-xl blur-xl" />
              <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-gradient-to-br from-secondary/30 to-primary/30 rounded-xl blur-xl" />
            </motion.div>

            {/* Scroll indicator */}
            <motion.div 
              className="mt-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1 }}
            >
              <ChevronDown className="h-6 w-6 mx-auto text-muted-foreground animate-bounce" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Platform Features Preview */}
      <section className="py-20 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">Platform Features</Badge>
            <h2 className="heading-2 mb-4">
              Everything you need,<br />
              <span className="text-gradient">all in one platform</span>
            </h2>
            <p className="body-large max-w-2xl mx-auto">
              From discussions to events, manage every aspect of your community with our comprehensive toolkit.
            </p>
          </div>

          {/* Feature Preview Card */}
          <div className="max-w-4xl mx-auto">
            <Card className="premium-card border-0 overflow-hidden">
              <div className="grid md:grid-cols-2">
                <CardContent className="p-8 flex flex-col justify-center">
                  <Badge className="w-fit mb-4 bg-primary/10 text-primary border-0">
                    Purpose-Driven Experiences
                  </Badge>
                  <h3 className="heading-3 mb-4">Looking to create purpose-driven experiences?</h3>
                  <p className="body-base mb-6">
                    Design engaging spaces tailored to your members' needs. Create channels, host events, 
                    and foster meaningful connections that keep your community coming back.
                  </p>
                  <ul className="space-y-3">
                    {features[0].items.map((item, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-secondary shrink-0" />
                        <span className="text-sm">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <div className="bg-gradient-to-br from-primary/10 to-secondary/10 p-8 flex items-center justify-center">
                  <div className="w-full max-w-xs bg-background rounded-xl shadow-lg p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">Community Hub</p>
                        <p className="text-xs text-muted-foreground">1,234 members online</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {['General Discussion', 'Announcements', 'Resources'].map((channel, i) => (
                        <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 text-sm">
                          <MessageCircle className="h-4 w-4 text-primary" />
                          {channel}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">Why Community?</Badge>
            <h2 className="heading-2 mb-4">
              Harness the transformative<br />
              <span className="text-gradient">power of your community</span>
            </h2>
            <p className="body-large max-w-2xl mx-auto">
              Communities drive loyalty, reduce churn, and create advocates who champion your brand.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {benefitCards.map((card, index) => (
              <Card 
                key={index} 
                className={`premium-card border-0 overflow-hidden group hover:shadow-2xl transition-all duration-500`}
              >
                <CardContent className={`p-8 bg-gradient-to-br ${card.gradient}`}>
                  <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-background/80 shadow-sm group-hover:scale-110 transition-transform">
                      <card.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-2">{card.title}</h3>
                      <p className="text-muted-foreground">{card.description}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {card.metrics.map((metric, mIndex) => (
                      <div 
                        key={mIndex} 
                        className="flex items-center gap-2 bg-background/60 backdrop-blur-sm rounded-full px-3 py-1.5 text-sm"
                      >
                        <metric.icon className="h-4 w-4 text-primary" />
                        {metric.label}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section className="py-20 bg-gradient-to-b from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <div>
              <Badge variant="secondary" className="mb-4">The Advantage</Badge>
              <h2 className="heading-2 mb-6">
                The WorkCentral<br />
                <span className="text-gradient">Community advantage</span>
              </h2>
              <p className="body-large mb-8">
                Drive engagement and gather valuable feedback while creating unforgettable experiences 
                for your community members.
              </p>
              
              <div className="space-y-6">
                {advantages.map((advantage, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="p-3 h-fit rounded-xl bg-primary/10">
                      <advantage.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">{advantage.title}</h4>
                      <p className="text-sm text-muted-foreground">{advantage.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <Card className="premium-card border-0 shadow-2xl">
                <CardContent className="p-8">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 text-center">
                      <p className="text-3xl font-bold text-primary mb-1">98%</p>
                      <p className="text-sm text-muted-foreground">Member satisfaction</p>
                    </div>
                    <div className="p-6 rounded-xl bg-gradient-to-br from-secondary/10 to-secondary/5 text-center">
                      <p className="text-3xl font-bold text-secondary mb-1">3x</p>
                      <p className="text-sm text-muted-foreground">Faster growth</p>
                    </div>
                    <div className="p-6 rounded-xl bg-gradient-to-br from-secondary/10 to-primary/5 text-center">
                      <p className="text-3xl font-bold text-primary mb-1">24/7</p>
                      <p className="text-sm text-muted-foreground">Community access</p>
                    </div>
                    <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/5 text-center">
                      <p className="text-3xl font-bold text-secondary mb-1">50%</p>
                      <p className="text-sm text-muted-foreground">Less support tickets</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              {/* Decorative elements */}
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-2xl" />
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gradient-to-br from-secondary/20 to-primary/20 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-12 max-w-6xl mx-auto">
            <div>
              <h2 className="heading-2 mb-4">
                Frequently<br />Asked<br />Questions
              </h2>
              <p className="text-muted-foreground mb-6">
                Everything you need to know about Community Spaces. Can't find the answer you're looking for?
              </p>
              <Button variant="outline" onClick={() => navigate('/contact')}>
                Contact Support
              </Button>
            </div>

            <div className="lg:col-span-2 space-y-4">
              {faqs.map((faq, index) => (
                <Card key={index} className="border border-border/50 hover:border-primary/20 transition-colors">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium flex items-center gap-2">
                      <ChevronDown className="h-4 w-4 text-primary" />
                      {faq.question}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 pl-10">
                    <p className="text-sm text-muted-foreground">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary via-primary to-secondary text-primary-foreground relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Experience WorkCentral<br />Community today.
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join thousands of communities already thriving on our platform. Start building yours for free.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              variant="secondary"
              className="text-lg px-8 py-6 group"
              onClick={() => navigate('/auth?mode=signup')}
            >
              Start Free Trial
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg px-8 py-6 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
              onClick={() => navigate('/contact')}
            >
              Talk to Sales
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CommunityLandingPage;
