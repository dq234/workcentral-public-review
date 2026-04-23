import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Briefcase, 
  Target, 
  TrendingUp,
  Building2,
  CheckCircle,
  ArrowRight,
  Star,
  Brain,
  Search,
  UserCheck,
  Zap,
  Award,
  Globe,
  Network
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { SITE_URL } from '@/config/urls';
import { useAuth } from '@/hooks/useAuth';
import { useRoleBasedRouting } from '@/hooks/useRoleBasedRouting';
import recruitHero from '@/assets/recruit-hero.jpg';
import { useTypewriter } from '@/hooks/useTypewriter';


const RecraftRecruitLanding: React.FC = () => {
  const { user } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();
  const { displayText } = useTypewriter({
    texts: ['Where Learning Meets Career Success', 'AI-Powered Recruitment', 'Verified Skills, Real Opportunities']
  });

  // Animation variants
  const fadeInVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Recraft Recruit - AI-Powered Recruitment Platform",
    "description": "Revolutionary AI-powered recruitment platform connecting skilled professionals with top employers through WorkCentral's learning ecosystem",
    "url": "https://workcentral.ng/learn/recruit",
    "provider": {
      "@type": "Organization",
      "name": "WorkCentral",
      "url": "https://workcentral.ng"
    },
    "serviceType": "Recruitment and Talent Acquisition",
    "areaServed": ["Nigeria", "West Africa"],
    "offers": [
      {
        "@type": "Offer",
        "name": "AI Job Matching",
        "description": "Smart job matching using AI and learning platform data"
      },
      {
        "@type": "Offer", 
        "name": "Hire Our Graduates",
        "description": "Access to trained professionals from Recraft learning programs"
      }
    ]
  };

  return (
    <>
      <ComprehensiveSEO
        title="Recraft Recruit - AI-Powered Recruitment | Find Jobs & Hire Talent Nigeria"
        description="Revolutionary AI-powered recruitment platform. Find jobs matched to your skills or hire from our pool of trained professionals. Direct connection between Recraft learning graduates and top employers in Nigeria."
        keywords={[
          "ai recruitment nigeria",
          "job matching platform",
          "hire trained professionals",
          "recraft recruit",
          "workcentral recruitment",
          "ai job search nigeria",
          "skill-based hiring",
          "graduate recruitment",
          "talent acquisition nigeria",
          "smart recruitment platform"
        ]}
        canonicalUrl={`${SITE_URL}/learn/recruit`}
        structuredData={structuredData}
      />

      <Helmet>
        <title>Recraft Recruit - AI-Powered Recruitment | Find Jobs & Hire Talent Nigeria</title>
        <meta name="description" content="Revolutionary AI-powered recruitment platform. Find jobs matched to your skills or hire from our pool of trained professionals. Direct connection between Recraft learning graduates and top employers in Nigeria." />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section 
          className="relative py-24 px-4 min-h-[100vh] flex items-center overflow-hidden"
          style={{
            backgroundImage: `url(${recruitHero})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        >
          {/* Animated background orbs */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/15 rounded-full blur-3xl animate-float" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl animate-pulse-soft" />
          </div>

          {/* Gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-br from-foreground/70 via-primary/50 to-secondary/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/30 to-primary/40" />

          {/* Floating Trust Badges */}
          <div className="absolute top-20 right-10 hidden lg:block animate-float">
            <Card className="glass-card border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-yellow-400" />
                  <span className="text-sm font-medium">150+ Placements</span>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="absolute bottom-20 left-10 hidden lg:block animate-float" style={{ animationDelay: '1.5s' }}>
            <Card className="glass-card border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">95% Match Accuracy</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="container mx-auto text-center relative z-10">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="space-y-8"
            >
              <motion.div
                variants={fadeInVariants}
                transition={{ duration: 0.5 }}
              >
                <Badge variant="outline" className="mb-6 bg-foreground/30 border-background/50 text-background backdrop-blur-md shadow-lg">
                  <Building2 className="mr-2 h-4 w-4" />
                  Powered by Recraft Learning
                </Badge>
              </motion.div>

              <motion.h1 
                variants={fadeInVariants}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-5xl lg:text-7xl font-bold mb-8 leading-tight"
              >
                <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                  {displayText}
                  <span className="animate-pulse text-background">|</span>
                </span>
              </motion.h1>

              <motion.p 
                variants={fadeInVariants}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="text-xl lg:text-2xl mb-12 max-w-4xl mx-auto leading-relaxed text-background/90 font-medium"
              >
                The first AI-powered recruitment platform that matches candidates based on verified skills 
                and connects Recraft graduates directly with top employers.
              </motion.p>

              <motion.div 
                variants={fadeInVariants}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex flex-col sm:flex-row justify-center gap-6"
              >
                <Link to="/learn/jobs">
                  <Button 
                    size="lg" 
                    className="premium-button group px-8 py-6 text-lg font-bold shadow-2xl"
                  >
                    <Search className="mr-2 h-5 w-5" />
                    Find My Dream Job
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </Button>
                </Link>
                <Link to="/learn/hire">
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="group border-2 border-background/30 bg-foreground/30 text-background hover:bg-foreground/50 backdrop-blur-md px-8 py-6 text-lg font-bold shadow-lg"
                  >
                    Hire Skilled Talent 
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Value Proposition - Dual Audience */}
        <section className="py-20 px-4">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-6">Two Sides, One Platform</h2>
              <p className="text-muted-foreground text-xl max-w-3xl mx-auto">
                Whether you're looking for your next opportunity or seeking top talent, 
                Recraft Recruit connects the right people at the right time.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-12">
              {/* For Job Seekers */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <Card className="border-2 border-primary/20 hover:border-primary/40 transition-all duration-300 hover:scale-105 hover:shadow-2xl group">
                <CardHeader className="text-center pb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">For Job Seekers</CardTitle>
                  <CardDescription className="text-lg">
                    Find opportunities that match your verified skills and learning achievements
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold">AI-Powered Job Matching</h4>
                        <p className="text-sm text-muted-foreground">Get matched to jobs based on your Recraft learning profile and verified skills</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold">Verified Skill Certificates</h4>
                        <p className="text-sm text-muted-foreground">Your Recraft certificates automatically validate your capabilities to employers</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold">Career Growth Tracking</h4>
                        <p className="text-sm text-muted-foreground">Continuous learning recommendations to advance your career</p>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4">
                    <Link to="/learn/jobs">
                      <Button className="w-full">Explore Opportunities</Button>
                    </Link>
                  </div>
                </CardContent>
                </Card>
              </motion.div>

              {/* For Employers */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <Card className="border-2 border-secondary/20 hover:border-secondary/40 transition-all duration-300 hover:scale-105 hover:shadow-2xl group">
                <CardHeader className="text-center pb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-secondary to-accent rounded-full flex items-center justify-center mx-auto mb-4">
                    <UserCheck className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">For Employers</CardTitle>
                  <CardDescription className="text-lg">
                    Hire from a curated pool of skilled, verified, and job-ready professionals
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold">Pre-Trained Talent Pool</h4>
                        <p className="text-sm text-muted-foreground">Access graduates from our professional training programs</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold">Skill Verification</h4>
                        <p className="text-sm text-muted-foreground">Every candidate's skills are verified through our learning platform</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold">Reduced Hiring Time</h4>
                        <p className="text-sm text-muted-foreground">Find qualified candidates 5x faster with AI-powered matching</p>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4">
                    <Link to="/learn/hire">
                      <Button variant="secondary" className="w-full">Start Hiring</Button>
                    </Link>
                  </div>
                </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        {/* AI-Powered Features */}
        <section className="py-20 px-4 bg-gradient-to-r from-primary/5 to-secondary/5">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <Badge variant="outline" className="mb-4">
                <Brain className="mr-2 h-4 w-4" />
                AI-Enhanced Recruitment
              </Badge>
              <h2 className="text-4xl font-bold mb-6">The Future of Hiring is Here</h2>
              <p className="text-muted-foreground text-xl max-w-3xl mx-auto">
                Our AI technology revolutionizes recruitment by connecting learning achievements with career opportunities
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group">
                  <CardHeader>
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                      <Brain className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-xl">Smart Skill Matching</CardTitle>
                    <CardDescription>
                      AI analyzes learning progress and matches candidates to roles requiring their exact skill set
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group">
                  <CardHeader>
                    <div className="w-16 h-16 bg-gradient-to-br from-secondary to-accent rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                      <TrendingUp className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-xl">Career Path Optimization</CardTitle>
                    <CardDescription>
                      Personalized career recommendations based on learning achievements and market demand
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                viewport={{ once: true }}
              >
                <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group">
                  <CardHeader>
                    <div className="w-16 h-16 bg-gradient-to-br from-accent to-primary rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                      <Zap className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-xl">Instant Verification</CardTitle>
                    <CardDescription>
                      Real-time skill verification through our integrated learning platform and assessment system
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Success Metrics */}
        <section className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Proven Results</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Our integrated approach delivers exceptional outcomes for both job seekers and employers
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <motion.div 
                className="p-6"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <div className="text-4xl font-bold text-primary mb-2">150+</div>
                <div className="text-muted-foreground">Successful Placements</div>
              </motion.div>
              <motion.div 
                className="p-6"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                viewport={{ once: true }}
              >
                <div className="text-4xl font-bold text-primary mb-2">95%</div>
                <div className="text-muted-foreground">Match Accuracy</div>
              </motion.div>
              <motion.div 
                className="p-6"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <div className="text-4xl font-bold text-primary mb-2">15 Days</div>
                <div className="text-muted-foreground">Average Time to Hire</div>
              </motion.div>
              <motion.div 
                className="p-6"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                viewport={{ once: true }}
              >
                <div className="text-4xl font-bold text-primary mb-2">25+</div>
                <div className="text-muted-foreground">Partner Companies</div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Integration with WorkCentral */}
        <section className="py-20 px-4">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <Badge variant="outline" className="mb-4">
                <Network className="mr-2 h-4 w-4" />
                WorkCentral Ecosystem
              </Badge>
              <h2 className="text-4xl font-bold mb-6">More Than Just Recruitment</h2>
              <p className="text-muted-foreground text-xl max-w-3xl mx-auto">
                Recraft Recruit is seamlessly integrated into the broader WorkCentral business ecosystem
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="text-center p-6 hover:shadow-lg transition-all duration-300">
                <Building2 className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Virtual Offices</h3>
                <p className="text-sm text-muted-foreground">Professional business addresses for remote teams</p>
              </Card>
              
              <Card className="text-center p-6 hover:shadow-lg transition-all duration-300">
                <Globe className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Meeting Rooms</h3>
                <p className="text-sm text-muted-foreground">Professional spaces for interviews and team meetings</p>
              </Card>
              
              <Card className="text-center p-6 hover:shadow-lg transition-all duration-300">
                <Users className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Coworking Spaces</h3>
                <p className="text-sm text-muted-foreground">Collaborative workspaces for growing teams</p>
              </Card>
              
              <Card className="text-center p-6 hover:shadow-lg transition-all duration-300">
                <Briefcase className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Business Setup</h3>
                <p className="text-sm text-muted-foreground">Complete business registration and setup services</p>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-primary to-secondary text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-6">
              Ready to Transform Your Career or Team?
            </h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Join the revolution where learning directly connects to career success
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/learn/jobs">
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-white text-primary hover:bg-white/90"
                >
                  <Search className="mr-2 h-5 w-5" />
                  Find Jobs Now
                </Button>
              </Link>
              <Link to="/learn/hire">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-transparent border-white hover:bg-white/10"
                >
                  Start Hiring Today <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default RecraftRecruitLanding;