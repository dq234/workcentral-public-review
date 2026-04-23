import React from 'react';
import { Helmet } from 'react-helmet-async';
import EnhancedMultiPositionSurvey from '@/components/surveys/enhanced/EnhancedMultiPositionSurvey';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Clock, Zap, Target, Users, TrendingUp, ArrowRight, Sparkles, Award, Shield } from 'lucide-react';
import recruitmentHero from '@/assets/recruitment-hero.jpg';

const MultiPositionRecruitmentPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Multi-Position Recruitment Assessment | WorkCentral</title>
        <meta name="description" content="Submit multiple positions in a single form for efficient AI-powered recruitment processing. Get tailored job descriptions and strategies for all your hiring needs." />
        <meta name="keywords" content="multi-position recruitment, bulk hiring, AI recruitment, job descriptions, hiring strategy" />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5">
        {/* Enhanced Hero Section with Image */}
        <div className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
          {/* Hero Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${recruitmentHero})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/40 via-primary/30 to-primary/25" />
          </div>
          
          {/* Hero Content */}
          <div className="relative z-10 container mx-auto px-4 text-center text-white">
            <div className="max-w-4xl mx-auto space-y-6">
              <Badge variant="secondary" className="text-lg px-6 py-3 bg-white/20 border-white/30 text-white backdrop-blur-sm">
                <Sparkles className="h-5 w-5 mr-2" />
                AI-Powered Multi-Position Intelligence
              </Badge>
              
              <h1 className="text-5xl md:text-7xl font-bold leading-tight">
                Revolutionize Your
                <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  Bulk Hiring
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl leading-relaxed opacity-95 max-w-3xl mx-auto">
                Submit multiple positions in one intelligent form. Get comprehensive recruitment strategies 
                with consistent branding and optimized workflows.
              </p>
              
              <div className="flex justify-center items-center gap-6 flex-wrap pt-6">
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-6 py-3">
                  <Zap className="h-5 w-5 text-yellow-300" />
                  <span className="font-semibold">70% Faster</span>
                </div>
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-6 py-3">
                  <Target className="h-5 w-5 text-green-300" />
                  <span className="font-semibold">Consistent Quality</span>
                </div>
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-6 py-3">
                  <TrendingUp className="h-5 w-5 text-blue-300" />
                  <span className="font-semibold">30% Savings</span>
                </div>
              </div>
              
              <div className="pt-8">
                <Button 
                  size="lg" 
                  className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-4 rounded-full shadow-xl"
                  onClick={() => document.getElementById('survey-section')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Start Multi-Position Assessment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
          
          {/* Floating Elements */}
          <div className="absolute top-20 left-10 bg-white/10 backdrop-blur-sm rounded-2xl p-4 animate-fade-in hidden lg:block">
            <Award className="h-8 w-8 text-yellow-300 mb-2" />
            <p className="text-white text-sm font-medium">Industry Leading</p>
          </div>
          
          <div className="absolute bottom-20 right-10 bg-white/10 backdrop-blur-sm rounded-2xl p-4 animate-fade-in hidden lg:block">
            <Shield className="h-8 w-8 text-green-300 mb-2" />
            <p className="text-white text-sm font-medium">Secure & Compliant</p>
          </div>
        </div>

        {/* Enhanced Benefits Section */}
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Why Choose Multi-Position Assessment?</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Transform your hiring process with our comprehensive solution designed for modern businesses
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <Card className="relative group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative z-10">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-xl">Lightning Fast Processing</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Single form for up to 10 positions
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Shared company information
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Simultaneous AI processing
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Coordinated delivery timeline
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
                <CardTitle className="text-xl">Unmatched Consistency</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Unified company voice across all JDs
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Coordinated role positioning
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Consistent compensation framework
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Aligned recruitment timeline
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="relative group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-purple-100 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <CardHeader className="relative z-10">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="text-xl">Strategic Advantage</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Holistic hiring strategy
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Resource optimization
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Market positioning insights
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    </div>
                    Bundle pricing benefits
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Survey Section */}
          <div id="survey-section" className="scroll-mt-20">
            <div className="text-center mb-8">
              <Badge variant="outline" className="text-lg px-6 py-2 mb-4">
                <Sparkles className="h-4 w-4 mr-2" />
                Enhanced Experience
              </Badge>
              <h2 className="text-3xl font-bold mb-4">Start Your Multi-Position Assessment</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Our enhanced form features auto-save, smart validation, and bulk operations to make your experience seamless.
              </p>
            </div>
            <EnhancedMultiPositionSurvey />
          </div>
        </div>

        {/* Enhanced Process Overview */}
        <div className="bg-gradient-to-r from-muted/30 to-muted/50 py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">How Multi-Position Processing Works</h2>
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
                <h3 className="text-xl font-bold mb-3">Company Setup</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Enter your company information once - automatically applied across all positions for consistency
                </p>
              </div>
              
              <div className="text-center group">
                <div className="relative mb-6">
                  <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl w-20 h-20 flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-3xl font-bold text-white">2</span>
                  </div>
                  <div className="hidden md:block absolute top-10 left-full w-full h-0.5 bg-gradient-to-r from-green-500 to-purple-500 -z-10"></div>
                </div>
                <h3 className="text-xl font-bold mb-3">Add Positions</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Define requirements for each role with bulk operations and smart templates for efficiency
                </p>
              </div>
              
              <div className="text-center group">
                <div className="relative mb-6">
                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl w-20 h-20 flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-3xl font-bold text-white">3</span>
                  </div>
                  <div className="hidden md:block absolute top-10 left-full w-full h-0.5 bg-gradient-to-r from-purple-500 to-orange-500 -z-10"></div>
                </div>
                <h3 className="text-xl font-bold mb-3">AI Processing</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Advanced AI processes all positions simultaneously with consistent quality and intelligent optimization
                </p>
              </div>
              
              <div className="text-center group">
                <div className="mb-6">
                  <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl w-20 h-20 flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-3xl font-bold text-white">4</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3">Strategy Delivery</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Receive comprehensive recruitment strategies with detailed insights for all positions
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MultiPositionRecruitmentPage;