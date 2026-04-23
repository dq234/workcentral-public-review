import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import UnifiedRecruitmentSurvey from '@/components/surveys/UnifiedRecruitmentSurvey';
import { Users, Target, DollarSign, Calendar, FileText, Building2 } from 'lucide-react';

const RecruitmentAssessmentPage = () => {
  const features = [
    {
      icon: Target,
      title: 'AI-Powered Job Description',
      description: 'Generate compelling, detailed job descriptions optimized for your target candidates.'
    },
    {
      icon: DollarSign,
      title: 'Salary Benchmarking',
      description: 'Get real-time salary data and compensation recommendations for your market.'
    },
    {
      icon: Users,
      title: 'Sourcing Strategy',
      description: 'Receive customized candidate sourcing recommendations and channel strategies.'
    },
    {
      icon: Calendar,
      title: 'Interview Process Design',
      description: 'Get a structured interview process tailored to your role and company culture.'
    },
    {
      icon: FileText,
      title: 'Evaluation Framework',
      description: 'Receive candidate assessment criteria and evaluation templates.'
    },
    {
      icon: Building2,
      title: 'Employer Branding Tips',
      description: 'Enhance your company\'s appeal with targeted employer branding recommendations.'
    }
  ];

  const handleSurveyComplete = (data: any) => {
    console.log('Recruitment survey completed:', data);
    // Handle completion - could redirect or show success message
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            AI-Powered Recruitment Strategy Assessment
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Get personalized recruitment strategies, optimized job descriptions, and data-driven hiring 
            recommendations tailored to your specific role and company needs. Complete our comprehensive 
            assessment in just 10-15 minutes.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {features.map((feature, index) => (
              <Card key={index} className="border-2 hover:border-primary/20 transition-colors">
                <CardHeader className="text-center">
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Survey Section */}
        <div className="mb-12">
          <UnifiedRecruitmentSurvey onComplete={handleSurveyComplete} />
        </div>

        {/* Benefits Section */}
        <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Why Choose Our Recruitment Intelligence Platform?</CardTitle>
            <CardDescription className="text-lg">
              Transform your hiring process with AI-powered insights and proven strategies
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">🎯 Data-Driven Insights</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Real-time salary benchmarking data</li>
                  <li>• Market demand analysis for skills</li>
                  <li>• Competitive intelligence reports</li>
                  <li>• Industry-specific hiring trends</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">⚡ Accelerated Hiring</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• AI-optimized job descriptions</li>
                  <li>• Multi-channel sourcing strategies</li>
                  <li>• Streamlined interview processes</li>
                  <li>• Automated candidate screening</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">🎨 Enhanced Employer Brand</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Compelling company messaging</li>
                  <li>• Culture-fit assessment tools</li>
                  <li>• Candidate experience optimization</li>
                  <li>• Employer value proposition design</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">📊 Quality Metrics</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Comprehensive evaluation frameworks</li>
                  <li>• Predictive hiring analytics</li>
                  <li>• Success tracking systems</li>
                  <li>• ROI measurement tools</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Value Section */}
        <div className="mt-12 text-center">
          <h2 className="text-2xl font-bold mb-4">Ready to Transform Your Hiring Process?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Join hundreds of companies who have streamlined their recruitment with our AI-powered platform. 
            Get started with your personalized recruitment strategy today.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RecruitmentAssessmentPage;