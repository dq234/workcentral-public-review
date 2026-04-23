import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import BusinessFormationSurvey from '@/components/surveys/BusinessFormationSurvey';
import { Building2, FileText, Shield, DollarSign, Calendar, Users } from 'lucide-react';

const BusinessFormationAssessmentPage = () => {
  const features = [
    {
      icon: Building2,
      title: 'AI-Powered Structure Recommendation',
      description: 'Get personalized business structure recommendations based on your unique needs and goals.'
    },
    {
      icon: Shield,
      title: 'Liability & Protection Analysis',
      description: 'Understand the protection levels and legal considerations for your business type.'
    },
    {
      icon: DollarSign,
      title: 'Cost & Timeline Estimation',
      description: 'Receive detailed cost breakdowns and realistic timeline projections for formation.'
    },
    {
      icon: FileText,
      title: 'Compliance Roadmap',
      description: 'Get a comprehensive list of requirements, permits, and ongoing compliance needs.'
    },
    {
      icon: Calendar,
      title: 'Personalized Action Plan',
      description: 'Receive step-by-step guidance tailored to your launch timeline and priorities.'
    },
    {
      icon: Users,
      title: 'Expert Consultation',
      description: 'Connect with our business formation specialists for personalized support.'
    }
  ];

  const handleSurveyComplete = (data: any) => {
    console.log('Survey completed:', data);
    // Handle completion - could redirect or show success message
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Business Formation Readiness Assessment
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Get AI-powered recommendations for the perfect business structure based on your unique needs, 
            goals, and circumstances. Complete our comprehensive assessment in just 5-10 minutes.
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
          <BusinessFormationSurvey onComplete={handleSurveyComplete} />
        </div>

        {/* Benefits Section */}
        <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Why Choose Our Business Formation Service?</CardTitle>
            <CardDescription className="text-lg">
              We make business formation simple, compliant, and tailored to your success
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">🎯 Personalized Approach</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• AI-powered structure recommendations</li>
                  <li>• Industry-specific compliance guidance</li>
                  <li>• Tailored timelines and cost estimates</li>
                  <li>• Custom documentation packages</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">⚡ Fast & Efficient</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Same-day name availability checks</li>
                  <li>• Express registration processing</li>
                  <li>• Digital document preparation</li>
                  <li>• Real-time status updates</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">🛡️ Complete Compliance</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• All regulatory requirements covered</li>
                  <li>• Industry-specific permits guidance</li>
                  <li>• Tax registration assistance</li>
                  <li>• Ongoing compliance support</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">💼 Expert Support</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Dedicated formation specialists</li>
                  <li>• Free consultation included</li>
                  <li>• Post-formation guidance</li>
                  <li>• Business banking assistance</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BusinessFormationAssessmentPage;