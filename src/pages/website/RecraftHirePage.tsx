import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Users, 
  UserCheck, 
  Target, 
  TrendingUp,
  Star,
  Award,
  Briefcase,
  Clock,
  ArrowRight,
  CheckCircle,
  Search,
  Brain,
  Building2,
  Zap,
  BarChart3,
  Globe,
  Shield
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { SITE_URL } from '@/config/urls';
import { useTypewriter } from '@/hooks/useTypewriter';
import PremiumHeroWrapper from '@/components/marketing/PremiumHeroWrapper';

const RecraftHirePage: React.FC = () => {
  const { displayText } = useTypewriter({
    texts: ['Hire Pre-Trained Talent', 'Verified Skills, Guaranteed Quality', '75% Faster Hiring']
  });
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Hire Our Graduates - Recraft Talent Acquisition",
    "description": "Hire skilled, verified professionals from Recraft's learning programs. Access pre-trained talent with validated skills and certifications.",
    "url": "https://workcentral.ng/learn/hire",
    "provider": {
      "@type": "Organization",
      "name": "WorkCentral",
      "url": "https://workcentral.ng"
    },
    "serviceType": "Talent Acquisition and Hiring",
    "areaServed": ["Nigeria", "West Africa"]
  };

  const talentCategories = [
    {
      title: "Software Development",
      count: "500+",
      skills: ["React", "Node.js", "Python", "Mobile Apps"],
      icon: "💻",
      avgSalary: "₦400k - ₦800k"
    },
    {
      title: "Digital Marketing",
      count: "300+",
      skills: ["SEO", "Google Ads", "Social Media", "Analytics"],
      icon: "📊",
      avgSalary: "₦250k - ₦500k"
    },
    {
      title: "Data & Analytics",
      count: "200+",
      skills: ["Python", "SQL", "Tableau", "Machine Learning"],
      icon: "📈",
      avgSalary: "₦350k - ₦700k"
    },
    {
      title: "Design & UX",
      count: "150+",
      skills: ["Figma", "Adobe Creative", "UI/UX", "Prototyping"],
      icon: "🎨",
      avgSalary: "₦300k - ₦600k"
    },
    {
      title: "Project Management",
      count: "250+",
      skills: ["Agile", "Scrum", "Leadership", "Communication"],
      icon: "🎯",
      avgSalary: "₦400k - ₦750k"
    },
    {
      title: "Business Analysis",
      count: "180+",
      skills: ["Requirements", "Process Mapping", "Stakeholder", "Documentation"],
      icon: "💼",
      avgSalary: "₦350k - ₦650k"
    }
  ];

  const hiringSteps = [
    {
      step: 1,
      title: "Tell Us Your Needs",
      description: "Describe your role requirements, skills needed, and team culture"
    },
    {
      step: 2,
      title: "AI Matches Candidates",
      description: "Our AI finds the best candidates from our verified talent pool"
    },
    {
      step: 3,
      title: "Review & Interview",
      description: "Review profiles and interview pre-screened, qualified candidates"
    },
    {
      step: 4,
      title: "Make Your Hire",
      description: "Select your ideal candidate and get them started immediately"
    }
  ];

  return (
    <>
      <ComprehensiveSEO
        title="Hire Our Graduates - Recraft Talent Acquisition | Skilled Professionals Nigeria"
        description="Hire skilled, verified professionals from Recraft's learning programs. Access pre-trained talent with validated skills in tech, marketing, data analysis, and more. Reduce hiring time by 75%."
        keywords={[
          "hire skilled professionals nigeria",
          "recraft graduates",
          "pre-trained talent",
          "verified skills hiring",
          "tech talent nigeria",
          "digital marketing professionals",
          "data analysts nigeria",
          "software developers hire",
          "skilled workforce nigeria",
          "talent acquisition nigeria"
        ]}
        canonicalUrl={`${SITE_URL}/learn/hire`}
        structuredData={structuredData}
      />

      <Helmet>
        <title>Hire Our Graduates - Recraft Talent Acquisition | Skilled Professionals Nigeria</title>
        <meta name="description" content="Hire skilled, verified professionals from Recraft's learning programs. Access pre-trained talent with validated skills in tech, marketing, data analysis, and more. Reduce hiring time by 75%." />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <PremiumHeroWrapper
          floatingBadges={[
            { text: '1,500+ Hires', icon: <CheckCircle className="h-5 w-5 text-green-500" />, position: 'top-right' },
            { text: '98% Success Rate', icon: <Target className="h-5 w-5 text-secondary" />, position: 'bottom-left' },
          ]}
        >
          <div className="text-center py-20">
            <Badge variant="outline" className="mb-6 bg-secondary/5 border-secondary/20">
              <Building2 className="mr-2 h-4 w-4" />
              Hire from Recraft
            </Badge>
            <h1 className="text-5xl lg:text-7xl font-bold mb-8 leading-tight">
              <span className="text-gradient bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                {displayText}
                <span className="animate-pulse">|</span>
              </span>
            </h1>
            <p className="text-xl lg:text-2xl mb-12 max-w-4xl mx-auto leading-relaxed text-muted-foreground">
              Access Nigeria's largest pool of skilled professionals with verified capabilities. 
              Reduce hiring time by 75% and get guaranteed quality talent.
            </p>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-12 animate-fade-in" style={{ animationDelay: '100ms' }}>
              {[
                { number: '1,500+', label: 'Hires', icon: <Users className="h-4 w-4" /> },
                { number: '15', label: 'Days Avg', icon: <Clock className="h-4 w-4" /> },
                { number: '98%', label: 'Success', icon: <Target className="h-4 w-4" /> },
              ].map((stat, index) => (
                <Card key={index} className="premium-card border-0">
                  <CardContent className="p-4 text-center">
                    <div className="flex items-center justify-center mb-2 text-primary">{stat.icon}</div>
                    <div className="text-2xl font-bold text-primary">{stat.number}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 animate-fade-in" style={{ animationDelay: '200ms' }}>
              <Button size="lg" className="premium-button group shadow-xl">
                <UserCheck className="mr-2 h-5 w-5" />
                Start Hiring Now
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button size="lg" variant="outline" className="border-primary/20 hover:bg-primary/5">
                Request Demo <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </PremiumHeroWrapper>

        {/* Talent Categories */}
        <section className="py-20 px-4">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-6">Available Talent Categories</h2>
              <p className="text-muted-foreground text-xl max-w-3xl mx-auto">
                Choose from our diverse pool of skilled professionals across various domains
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {talentCategories.map((category, index) => (
                <Card key={index} className="hover:shadow-lg transition-all duration-300 hover:border-secondary/40">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-3xl">{category.icon}</span>
                      <Badge variant="secondary" className="bg-secondary/10 text-secondary">
                        {category.count} Available
                      </Badge>
                    </div>
                    <CardTitle className="text-xl">{category.title}</CardTitle>
                    <CardDescription className="text-base text-secondary font-medium">
                      {category.avgSalary} /month
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-medium mb-2 text-sm">Core Skills:</h4>
                        <div className="flex flex-wrap gap-1">
                          {category.skills.map((skill, skillIndex) => (
                            <Badge key={skillIndex} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button variant="outline" className="w-full mt-4">
                        View Candidates
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Why Hire from Recraft */}
        <section className="py-20 px-4 bg-gradient-to-r from-secondary/5 to-primary/5">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <Badge variant="outline" className="mb-4">
                <Award className="mr-2 h-4 w-4" />
                Verified Excellence
              </Badge>
              <h2 className="text-4xl font-bold mb-6">Why Hire from Recraft?</h2>
              <p className="text-muted-foreground text-xl max-w-3xl mx-auto">
                Our graduates come with guaranteed skills, verified through comprehensive training and assessment
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              <Card className="text-center p-6 border-0 shadow-lg">
                <Shield className="h-12 w-12 text-secondary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">100% Verified Skills</h3>
                <p className="text-sm text-muted-foreground">
                  Every candidate's skills are validated through our comprehensive assessment system
                </p>
              </Card>

              <Card className="text-center p-6 border-0 shadow-lg">
                <Brain className="h-12 w-12 text-secondary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">AI-Powered Matching</h3>
                <p className="text-sm text-muted-foreground">
                  Smart algorithms match candidates to your exact requirements and company culture
                </p>
              </Card>

              <Card className="text-center p-6 border-0 shadow-lg">
                <Clock className="h-12 w-12 text-secondary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Faster Hiring</h3>
                <p className="text-sm text-muted-foreground">
                  Reduce time-to-hire by 75% with pre-screened, ready-to-work professionals
                </p>
              </Card>

              <Card className="text-center p-6 border-0 shadow-lg">
                <BarChart3 className="h-12 w-12 text-secondary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Proven Results</h3>
                <p className="text-sm text-muted-foreground">
                  98% hiring success rate with continuous performance tracking and support
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Hiring Process */}
        <section className="py-20 px-4">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-6">Simple 4-Step Hiring Process</h2>
              <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
                From requirement to hire in just 15 days on average
              </p>
            </div>

            <div className="grid md:grid-cols-4 gap-8">
              {hiringSteps.map((step, index) => (
                <div key={index} className="text-center relative">
                  <div className="bg-gradient-to-br from-secondary to-primary text-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6 text-xl font-bold shadow-lg">
                    {step.step}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">
                    {step.description}
                  </p>
                  {/* Connection line */}
                  {index < hiringSteps.length - 1 && (
                    <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-gradient-to-r from-secondary/30 to-transparent transform translate-x-8"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Success Metrics */}
        <section className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Proven Success Metrics</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Our results speak for themselves
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div className="p-6">
                <div className="text-4xl font-bold text-secondary mb-2">1,500+</div>
                <div className="text-muted-foreground">Successful Hires</div>
              </div>
              <div className="p-6">
                <div className="text-4xl font-bold text-secondary mb-2">15</div>
                <div className="text-muted-foreground">Days Avg. Hire Time</div>
              </div>
              <div className="p-6">
                <div className="text-4xl font-bold text-secondary mb-2">98%</div>
                <div className="text-muted-foreground">Client Satisfaction</div>
              </div>
              <div className="p-6">
                <div className="text-4xl font-bold text-secondary mb-2">500+</div>
                <div className="text-muted-foreground">Partner Companies</div>
              </div>
            </div>
          </div>
        </section>

        {/* Integration Benefits */}
        <section className="py-20 px-4">
          <div className="container mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge variant="outline" className="mb-4">
                  <Building2 className="mr-2 h-4 w-4" />
                  WorkCentral Ecosystem
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Complete Business Solution</h2>
                <p className="text-xl text-muted-foreground mb-8">
                  Beyond talent acquisition, get access to the full WorkCentral business ecosystem
                </p>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold mb-1">Virtual Office Setup</h3>
                      <p className="text-muted-foreground">Professional business addresses for your new remote team members</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold mb-1">Meeting Spaces</h3>
                      <p className="text-muted-foreground">Professional interview rooms and team collaboration spaces</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold mb-1">Ongoing Training</h3>
                      <p className="text-muted-foreground">Continuous skill development for your hired talent through Recraft</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold mb-1">Business Setup Support</h3>
                      <p className="text-muted-foreground">Complete business registration and compliance support</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="relative">
                <Card className="p-8 shadow-2xl">
                  <h3 className="text-2xl font-bold mb-6 text-center">Ready to Start Hiring?</h3>
                  <div className="space-y-4">
                    <Input placeholder="Company Name" className="h-12" />
                    <Input placeholder="Your Email" className="h-12" />
                    <Input placeholder="Role You're Hiring For" className="h-12" />
                    <Button size="lg" className="w-full bg-secondary hover:bg-secondary/90">
                      Get Matched Candidates
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground text-center mt-4">
                    Get your first candidate recommendations within 24 hours
                  </p>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-secondary to-primary text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-6">
              Ready to Hire Top Talent?
            </h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Join 500+ companies who have successfully hired skilled professionals through Recraft
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button
                size="lg"
                variant="secondary"
                className="bg-white text-secondary hover:bg-white/90"
              >
                <UserCheck className="mr-2 h-5 w-5" />
                Start Hiring Today
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-white hover:bg-white/10"
              >
                Schedule Demo <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default RecraftHirePage;