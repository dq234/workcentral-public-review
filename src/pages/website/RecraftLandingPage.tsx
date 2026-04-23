import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  GraduationCap, 
  Users, 
  Briefcase, 
  Target, 
  ChevronRight,
  BookOpen,
  Trophy,
  Network,
  ArrowRight,
  Star,
  TrendingUp,
  Brain,
  Zap,
  Building2,
  CheckCircle,
  PlayCircle,
  BarChart3,
  Globe,
  Shield,
  Award,
  Sparkles,
  Bot
} from 'lucide-react';
import { RecraftRecruitCTA } from '@/components/website/recruitment/RecraftRecruitCTA';
import { Helmet } from 'react-helmet-async';
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";
import heroImage from "@/assets/learn-hero.jpg";
import { useTypewriter } from "@/hooks/useTypewriter";

const RecraftLandingPage: React.FC = () => {
  const { user } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();
  const { displayText } = useTypewriter({
    texts: ['Empowering African Youth', 'AI-Powered Learning', 'Career-Ready Skills', 'For a Brighter Tomorrow']
  });

  const handleGetStarted = () => {
    if (user) {
      redirectToDashboard();
    } else {
      // Navigate to auth with learn platform context
      window.location.href = "/auth?signup=true&platform=learn";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Recraft - AI-Powered Learning Platform | WorkCentral</title>
        <meta name="description" content="Transform your business with Recraft by WorkCentral: AI-powered learning platform featuring personalized training, corporate solutions, and career advancement programs." />
        <meta name="keywords" content="AI learning platform, corporate training, professional development, WorkCentral, business training, online courses, skill development" />
      </Helmet>

      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative min-h-screen flex items-center pt-16 bg-gradient-to-b from-foreground via-foreground/95 to-primary/10"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/50 to-foreground/70" />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url(${heroImage})` }}
        />

        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-float" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl animate-pulse-soft" />
        </div>

        {/* Floating Trust Badges */}
        <div className="absolute top-20 right-10 hidden lg:block animate-float">
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)}</div>
                <span className="text-sm font-medium">4.8/5 Rating</span>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="absolute bottom-20 left-10 hidden lg:block animate-float" style={{ animationDelay: '1.5s' }}>
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">500+ Students</span>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="text-left"
            >
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.5 }}
              >
                <Badge variant="secondary" className="mb-6 bg-background/20 text-background backdrop-blur-sm border-background/20">
                  <Building2 className="mr-2 h-4 w-4" />
                  Powered by WorkCentral
                </Badge>
              </motion.div>
              
              <motion.h1 
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="text-4xl sm:text-6xl font-bold text-background mb-6 leading-tight"
              >
                <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                  {displayText}
                  <span className="animate-pulse text-background">|</span>
                </span>
              </motion.h1>
              
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.5 }}
                className="text-xl text-background/70 mb-8"
              >
                Bridge the gap between education and employment with Recraft's intelligent learning platform. 
                Essential skills, real opportunities, and support to build a successful future in today's competitive world.
              </motion.p>

              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Button
                  size="lg"
                  className="premium-button text-lg hover-scale group"
                  onClick={handleGetStarted}
                >
                  <PlayCircle className="mr-2 h-5 w-5" />
                  {user ? "Go to Dashboard" : "Start Learning Free"}
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="text-background border-background/30 hover:bg-background/10 text-lg hover-scale" 
                  asChild
                >
                  <Link to="/learn/recruit">
                    <Briefcase className="mr-2 h-5 w-5" />
                    Find Jobs & Hire Talent
                  </Link>
                </Button>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="lg:block hidden"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-lg blur-3xl" />
                <img 
                  src={heroImage}
                  alt="AI-Powered Learning Platform Dashboard" 
                  className="relative rounded-lg shadow-2xl"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Platform Stats */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <motion.div 
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-4">Trusted by Leading Organizations</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Join thousands of companies transforming their workforce with AI-powered learning
            </p>
          </motion.div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "500+", label: "Active Learners" },
              { value: "50+", label: "Courses Available" },
              { value: "95%", label: "Completion Rate" },
              { value: "25+", label: "Partner Companies" }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ y: 30, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                viewport={{ once: true }}
                className="p-6"
              >
                <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">
              AI-Powered Excellence
            </Badge>
            <h2 className="text-4xl font-bold mb-6">Why Choose Recraft?</h2>
            <p className="text-muted-foreground text-xl max-w-3xl mx-auto">
              Experience the next generation of corporate learning with our AI-driven platform designed for modern businesses
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: "AI-Powered Personalization",
                description: "Intelligent learning paths that adapt to your pace, style, and career goals",
                features: [
                  "Smart content recommendations",
                  "Adaptive difficulty progression", 
                  "Personalized skill assessments"
                ],
                gradient: "from-primary to-secondary"
              },
              {
                icon: Building2,
                title: "WorkCentral Integration",
                description: "Seamless connection to Nigeria's largest business ecosystem", 
                features: [
                  "Direct job placement via Recraft Recruit",
                  "Company-sponsored training programs",
                  "Access to hiring partners"
                ],
                gradient: "from-secondary to-accent"
              },
              {
                icon: BarChart3,
                title: "Enterprise Analytics",
                description: "Comprehensive insights into learning progress and business impact",
                features: [
                  "Real-time progress tracking",
                  "ROI measurement tools",
                  "Skills gap analysis"
                ],
                gradient: "from-accent to-primary"
              }
            ].map((card, index) => (
              <motion.div
                key={index}
                initial={{ y: 30, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                viewport={{ once: true }}
              >
                <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover-scale h-full">
                  <CardHeader className="pb-4">
                    <div className={`w-16 h-16 bg-gradient-to-br ${card.gradient} rounded-full flex items-center justify-center mx-auto mb-4`}>
                      <card.icon className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-xl">{card.title}</CardTitle>
                    <CardDescription className="text-base">
                      {card.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm space-y-3 text-left">
                      {card.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                          {feature.includes("Recraft Recruit") ? (
                            <span>
                              Direct job placement via <Link to="/learn/recruit" className="text-primary hover:underline">Recraft Recruit</Link>
                            </span>
                          ) : feature.includes("hiring partners") ? (
                            <span>
                              Access to <Link to="/learn/hire" className="text-primary hover:underline">hiring partners</Link>
                            </span>
                          ) : (
                            feature
                          )}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">
              <Sparkles className="mr-2 h-4 w-4" />
              AI-Enhanced Learning
            </Badge>
            <h2 className="text-4xl font-bold mb-6">Experience the Future of Corporate Training</h2>
            <p className="text-muted-foreground text-xl max-w-3xl mx-auto">
              Our AI-powered platform revolutionizes how organizations train their workforce
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">AI Learning Assistant</h3>
                  <p className="text-muted-foreground">
                    24/7 intelligent tutoring with personalized guidance, instant answers, and adaptive learning recommendations.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Smart Skill Assessment</h3>
                  <p className="text-muted-foreground">
                    AI-powered skill gap analysis identifies knowledge gaps and creates targeted learning plans for optimal career growth.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Automated Content Creation</h3>
                  <p className="text-muted-foreground">
                    Generate custom training materials, quizzes, and assessments tailored to your organization's specific needs.
                  </p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl p-8 border">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-lg font-semibold">AI Learning Dashboard</h4>
                  <Badge variant="outline">Live Demo</Badge>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Brain className="h-5 w-5 text-primary" />
                      <span className="font-medium">Skills Analysis</span>
                    </div>
                    <span className="text-primary font-semibold">92%</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Trophy className="h-5 w-5 text-green-600" />
                      <span className="font-medium">Completion Rate</span>
                    </div>
                    <span className="text-green-600 font-semibold">95%</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <BarChart3 className="h-5 w-5 text-blue-600" />
                      <span className="font-medium">Learning Hours</span>
                    </div>
                    <span className="text-blue-600 font-semibold">240h</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6">Launch Your Training in 30 Minutes</h2>
            <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
              From setup to active learning - get your team trained faster than ever
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center relative">
              <div className="bg-gradient-to-br from-primary to-secondary text-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6 text-xl font-bold shadow-lg">
                1
              </div>
              <h3 className="text-xl font-semibold mb-3">Quick Setup</h3>
              <p className="text-muted-foreground">
                Configure your organization's training environment in under 5 minutes with our guided setup wizard
              </p>
              {/* Connection line */}
              <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary/30 to-transparent transform translate-x-8"></div>
            </div>

            <div className="text-center relative">
              <div className="bg-gradient-to-br from-secondary to-accent text-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6 text-xl font-bold shadow-lg">
                2
              </div>
              <h3 className="text-xl font-semibold mb-3">AI Course Creation</h3>
              <p className="text-muted-foreground">
                Our AI analyzes your needs and automatically generates customized training content for your team
              </p>
              <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-gradient-to-r from-secondary/30 to-transparent transform translate-x-8"></div>
            </div>

            <div className="text-center relative">
              <div className="bg-gradient-to-br from-accent to-primary text-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6 text-xl font-bold shadow-lg">
                3
              </div>
              <h3 className="text-xl font-semibold mb-3">Team Enrollment</h3>
              <p className="text-muted-foreground">
                Invite team members and track their progress with real-time analytics and automated reporting
              </p>
              <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-gradient-to-r from-accent/30 to-transparent transform translate-x-8"></div>
            </div>

            <div className="text-center">
              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6 text-xl font-bold shadow-lg">
                ✓
              </div>
              <h3 className="text-xl font-semibold mb-3">Scale & Grow</h3>
              <p className="text-muted-foreground">
                Monitor ROI, measure skill improvements, and continuously optimize your training programs
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Solutions */}
      <section className="py-20 px-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">
              Enterprise Ready
            </Badge>
            <h2 className="text-4xl font-bold mb-6">Built for Modern Businesses</h2>
            <p className="text-muted-foreground text-xl max-w-3xl mx-auto">
              Comprehensive training solutions that scale with your organization
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <Shield className="h-8 w-8 text-primary mb-3" />
                <CardTitle>Enterprise Security</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• SSO integration with Active Directory</li>
                  <li>• GDPR & SOC 2 compliant</li>
                  <li>• End-to-end encryption</li>
                  <li>• Regular security audits</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <Globe className="h-8 w-8 text-primary mb-3" />
                <CardTitle>Global Deployment</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Multi-language support</li>
                  <li>• Local compliance frameworks</li>
                  <li>• 99.9% uptime guarantee</li>
                  <li>• CDN-powered global delivery</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <BarChart3 className="h-8 w-8 text-primary mb-3" />
                <CardTitle>Advanced Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Real-time learning analytics</li>
                  <li>• ROI measurement tools</li>
                  <li>• Custom reporting dashboards</li>
                  <li>• API for data integration</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* WorkCentral Integration */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <Badge variant="outline" className="mb-6">
                <Building2 className="mr-2 h-4 w-4" />
                Powered by WorkCentral
              </Badge>
              <h2 className="text-4xl font-bold mb-8">
                Connect Learning to Opportunity
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Recraft is the learning arm of WorkCentral's comprehensive business ecosystem, 
                creating direct pathways from skill development to career advancement.
              </p>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Direct Recruitment Pipeline</h3>
                    <p className="text-muted-foreground">Connect with 200+ companies in WorkCentral's network actively hiring skilled professionals</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Network className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Business Mentorship Network</h3>
                    <p className="text-muted-foreground">Access to industry leaders and entrepreneurs within our ecosystem for career guidance</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Trophy className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Preferred Hiring Programs</h3>
                    <p className="text-muted-foreground">Graduates get priority consideration for roles at WorkCentral portfolio companies</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-primary/5 to-secondary/5 p-8 rounded-2xl">
              <h3 className="text-2xl font-semibold mb-6">WorkCentral Ecosystem</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-background rounded-lg shadow-sm">
                  <span className="font-medium">Business Registration & Setup</span>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex justify-between items-center p-4 bg-background rounded-lg shadow-sm">
                  <span className="font-medium">Virtual Offices & Workspaces</span>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex justify-between items-center p-4 bg-background rounded-lg shadow-sm">
                  <span className="font-medium">Talent & Recruitment Services</span>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex justify-between items-center p-4 bg-primary/10 rounded-lg shadow-sm border-2 border-primary/20">
                  <span className="font-semibold text-primary">Recraft Learning Platform</span>
                  <Badge variant="secondary">You are here</Badge>
                </div>
                <div className="flex justify-between items-center p-4 bg-background rounded-lg shadow-sm">
                  <span className="font-medium">Digital Tools & Solutions</span>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recraft Recruit Integration */}
      <RecraftRecruitCTA />

      {/* Success Stories */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6">Success Stories</h2>
            <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
              See how professionals and organizations are transforming with Recraft
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4">
                  "Recraft's AI-powered learning transformed our team's productivity by 40%. The personalized training paths were exactly what we needed."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold">AO</span>
                  </div>
                  <div>
                    <div className="font-semibold">Adebayo Ola</div>
                    <div className="text-sm text-muted-foreground">HR Director, TechFlow Ltd</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4">
                  "From zero to certified in 6 weeks! The AI mentor guided me through complex topics and I landed my dream job through WorkCentral's network."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold">CI</span>
                  </div>
                  <div>
                    <div className="font-semibold">Chioma Igwe</div>
                    <div className="text-sm text-muted-foreground">Software Developer</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4">
                  "The ROI tracking and skills analytics helped us make data-driven training decisions. Our employee satisfaction increased by 60%."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold">KA</span>
                  </div>
                  <div>
                    <div className="font-semibold">Kemi Adeyemi</div>
                    <div className="text-sm text-muted-foreground">Learning & Development Manager</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-gradient-to-r from-primary via-primary to-secondary text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10"></div>
        <div className="container mx-auto text-center relative z-10">
          <h2 className="text-4xl lg:text-5xl font-bold mb-8">
            Ready to Transform Your Organization?
          </h2>
          <p className="text-xl lg:text-2xl mb-12 max-w-3xl mx-auto">
            Join 10,000+ professionals using Recraft to advance their careers and grow their businesses through AI-powered learning
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-6 mb-12">
            <Link to="/courses">
              <Button size="lg" variant="secondary" className="bg-white text-primary hover:bg-white/90 shadow-xl">
                <PlayCircle className="mr-2 h-5 w-5" />
                Start Free Trial
              </Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="outline" className="text-white border-white/40 hover:bg-white/10 backdrop-blur-sm">
                Schedule Demo <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-8 text-sm opacity-90">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span>Free 14-day trial</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span>No setup fees</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span>Cancel anytime</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default RecraftLandingPage;