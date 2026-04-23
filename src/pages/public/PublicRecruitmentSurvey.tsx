import React, { Suspense } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { Users, Target, DollarSign, Calendar, FileText, Building2, CheckCircle, ArrowRight, Sparkles, Award, Shield, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import singleRecruitmentHero from '@/assets/single-recruitment-hero.jpg';

// Lazy load the unified survey component
const UnifiedRecruitmentSurvey = React.lazy(() => import('@/components/surveys/UnifiedRecruitmentSurvey'));

const PublicRecruitmentSurvey = () => {
  const features = [
    {
      icon: Target,
      title: 'Expert Job Description',
      description: 'Receive compelling, detailed job descriptions crafted by recruitment experts with proven success rates.',
      highlight: 'AI-Enhanced'
    },
    {
      icon: DollarSign,
      title: 'Salary Benchmarking',
      description: 'Get market-competitive salary ranges based on real-time role, location, and industry data.',
      highlight: 'Data-Driven'
    },
    {
      icon: Users,
      title: 'Sourcing Strategy',
      description: 'Receive customized candidate sourcing strategies tailored to your specific industry and requirements.',
      highlight: 'Personalized'
    },
    {
      icon: Calendar,
      title: 'Timeline Optimization',
      description: 'Expert-optimized hiring timeline to ensure quality candidates and efficient recruitment process.',
      highlight: 'Accelerated'
    },
    {
      icon: FileText,
      title: 'Interview Framework',
      description: 'Structured interview questions and evaluation criteria for consistent, unbiased hiring decisions.',
      highlight: 'Comprehensive'
    },
    {
      icon: Building2,
      title: 'Company Branding',
      description: 'Employer branding recommendations and strategies to attract top-tier talent to your organization.',
      highlight: 'Strategic'
    }
  ];

  const benefits = [
    'Reduce time-to-hire by up to 50%',
    'Improve candidate quality and cultural fit',
    'Streamline your entire recruitment process',
    'Access to our exclusive talent network',
    'Dedicated recruitment specialist support',
    'No upfront costs or long-term commitments'
  ];

  const stats = [
    { number: '90%', label: 'Client Satisfaction Rate' },
    { number: '50%', label: 'Faster Hiring Process' },
    { number: '250+', label: 'Successful Placements' },
    { number: '24h', label: 'Initial Response Time' }
  ];

  const handleSurveyComplete = (data: any) => {
    console.log('Survey completed:', data);
    // The survey component handles submission internally
  };

  return (
    <>
      <Helmet>
        <title>Free Recruitment Consultation | WorkCentral</title>
        <meta name="description" content="Get a free recruitment consultation and expert hiring strategy tailored to your business needs. Complete our comprehensive assessment today." />
        <meta name="keywords" content="recruitment, hiring, talent acquisition, job posting, candidate sourcing, free consultation" />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5">
        {/* Enhanced Hero Section with Image */}
        <div className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
          {/* Hero Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${singleRecruitmentHero})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/40 via-primary/30 to-primary/25" />
          </div>
          
          {/* Hero Content */}
          <div className="relative z-10 container mx-auto px-4 text-center text-white">
            <div className="max-w-5xl mx-auto space-y-6">
              <Badge variant="secondary" className="text-lg px-6 py-3 bg-white/20 border-white/30 text-white backdrop-blur-sm">
                <Sparkles className="h-5 w-5 mr-2" />
                Free Expert Consultation
              </Badge>
              
              <h1 className="text-5xl md:text-7xl font-bold leading-tight">
                Find Your Perfect
                <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  Candidate
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl leading-relaxed opacity-95 max-w-4xl mx-auto">
                Get expert recruitment consultation and tailored hiring strategies. 
                From job descriptions to candidate sourcing - we've got you covered.
              </p>
              
              {/* Stats */}
              <div className="flex justify-center items-center gap-8 flex-wrap pt-6">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center bg-white/20 backdrop-blur-sm rounded-xl px-6 py-4">
                    <div className="text-3xl font-bold text-white">{stat.number}</div>
                    <div className="text-sm opacity-90">{stat.label}</div>
                  </div>
                ))}
              </div>
              
              <div className="pt-8">
                <Button 
                  size="lg" 
                  className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-4 rounded-full shadow-xl"
                  onClick={() => document.getElementById('consultation-form')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Start Recruitment Assessment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
          
          {/* Floating Elements */}
          <div className="absolute top-20 left-10 bg-white/10 backdrop-blur-sm rounded-2xl p-4 animate-fade-in hidden lg:block">
            <Award className="h-8 w-8 text-yellow-300 mb-2" />
            <p className="text-white text-sm font-medium">Award Winning</p>
          </div>
          
          <div className="absolute bottom-20 right-10 bg-white/10 backdrop-blur-sm rounded-2xl p-4 animate-fade-in hidden lg:block">
            <Shield className="h-8 w-8 text-green-300 mb-2" />
            <p className="text-white text-sm font-medium">Trusted by 250+</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-16">
          {/* Why Choose Our Recruitment Assessment Plan */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Why Choose Our Recruitment Assessment Plan?</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Transform your hiring process with our comprehensive solution designed for modern businesses
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <Card className="relative group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative z-10">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Target className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-xl">Expert-Driven Solutions</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    AI-enhanced job descriptions
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    Market-competitive salary data
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    Custom sourcing strategies
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    Optimized interview framework
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="relative group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-green-100 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative z-10">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="text-xl">Proven Results</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    50% faster hiring process
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    90% client satisfaction rate
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    250+ successful placements
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    24-hour initial response
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="relative group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-purple-100 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative z-10">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <DollarSign className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="text-xl">Cost-Effective Value</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    No upfront costs
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    Flexible payment options
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    ROI-focused strategies
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    </div>
                    Long-term partnership benefits
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Start Your Recruitment Assessment Section */}
          <div id="consultation-form" className="scroll-mt-20 mb-20">
            <div className="text-center mb-8">
              <Badge variant="outline" className="text-lg px-6 py-2 mb-4">
                <Sparkles className="h-4 w-4 mr-2" />
                Enhanced Experience
              </Badge>
              <h2 className="text-3xl font-bold mb-4">Start Your Recruitment Assessment</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Complete our comprehensive assessment to receive a personalized recruitment strategy tailored to your needs.
              </p>
            </div>
            
            <Suspense fallback={
              <div className="flex items-center justify-center py-20">
                <LoadingSpinner />
              </div>
            }>
              <UnifiedRecruitmentSurvey onComplete={handleSurveyComplete} />
            </Suspense>
          </div>
        </div>

        {/* How Our Recruitment Process Works */}
        <div className="bg-gradient-to-r from-muted/30 to-muted/50 py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">How Our Recruitment Process Works</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Our streamlined process ensures efficiency while maintaining the highest quality standards
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center group">
                <div className="relative mb-6">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl w-20 h-20 flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-3xl font-bold text-white">1</span>
                  </div>
                  {/* Connection line for desktop */}
                  <div className="hidden md:block absolute top-10 left-full w-full h-0.5 bg-gradient-to-r from-blue-500 to-green-500 -z-10"></div>
                </div>
                <h3 className="text-xl font-bold mb-3">Assessment Completion</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Fill out our comprehensive recruitment survey to provide detailed requirements and preferences
                </p>
              </div>
              
              <div className="text-center group">
                <div className="relative mb-6">
                  <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl w-20 h-20 flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-3xl font-bold text-white">2</span>
                  </div>
                  <div className="hidden md:block absolute top-10 left-full w-full h-0.5 bg-gradient-to-r from-green-500 to-purple-500 -z-10"></div>
                </div>
                <h3 className="text-xl font-bold mb-3">Expert Analysis</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Our recruitment specialists analyze your requirements and develop customized strategies
                </p>
              </div>
              
              <div className="text-center group">
                <div className="relative mb-6">
                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl w-20 h-20 flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-3xl font-bold text-white">3</span>
                  </div>
                  <div className="hidden md:block absolute top-10 left-full w-full h-0.5 bg-gradient-to-r from-purple-500 to-orange-500 -z-10"></div>
                </div>
                <h3 className="text-xl font-bold mb-3">Strategy Creation</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Receive tailored job descriptions, sourcing plans, and comprehensive hiring strategies
                </p>
              </div>
              
              <div className="text-center group">
                <div className="mb-6">
                  <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl w-20 h-20 flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-3xl font-bold text-white">4</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3">Implementation Support</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Get ongoing support and guidance to execute your recruitment strategy successfully
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-16">


          {/* Enhanced Benefits Section */}
          <Card className="relative overflow-hidden mb-16">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-secondary/5 to-primary/5" />
            <CardHeader className="text-center relative z-10">
              <CardTitle className="text-4xl mb-4">Why Choose WorkCentral for Recruitment?</CardTitle>
              <CardDescription className="text-xl">
                Transform your hiring process with our proven recruitment strategies and expert support
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-white/50 backdrop-blur-sm">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <span className="text-foreground font-medium">{benefit}</span>
                  </div>
                ))}
              </div>
              
              <div className="text-center">
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button asChild size="lg" className="rounded-full">
                    <Link to="/contact">
                      Schedule a Call
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" asChild size="lg" className="rounded-full">
                    <Link to="/multi-position-recruitment">
                      Need Multiple Positions?
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Enhanced CTA Footer */}
          <div className="text-center bg-gradient-to-r from-muted/30 to-muted/50 rounded-3xl p-12">
            <h3 className="text-2xl font-bold mb-4">Need Immediate Assistance?</h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Our recruitment specialists are here to help. Get in touch for personalized support 
              or learn more about our comprehensive recruitment services.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline" asChild size="lg">
                <Link to="/contact">Contact Our Experts</Link>
              </Button>
              <Button variant="outline" asChild size="lg">
                <Link to="/services/recruitment">Explore Our Services</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PublicRecruitmentSurvey;