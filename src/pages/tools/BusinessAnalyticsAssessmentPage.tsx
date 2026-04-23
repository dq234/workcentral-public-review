import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import BusinessAnalyticsSurvey from '@/components/surveys/BusinessAnalyticsSurvey';
import { BarChart3, PieChart, TrendingUp, Target, Database, Zap } from 'lucide-react';

const BusinessAnalyticsAssessmentPage = () => {
  const features = [
    {
      icon: BarChart3,
      title: 'Performance Dashboard Design',
      description: 'Get recommendations for KPI dashboards tailored to your business model.'
    },
    {
      icon: Database,
      title: 'Data Architecture Assessment',
      description: 'Evaluate your current data infrastructure and identify optimization opportunities.'
    },
    {
      icon: TrendingUp,
      title: 'Predictive Analytics Roadmap',
      description: 'Discover which predictive models could drive the most value for your business.'
    },
    {
      icon: Target,
      title: 'Goal Tracking Strategy',
      description: 'Learn how to set, track, and achieve measurable business objectives.'
    },
    {
      icon: PieChart,
      title: 'Revenue Analytics Framework',
      description: 'Understand revenue drivers and create actionable insights for growth.'
    },
    {
      icon: Zap,
      title: 'Real-time Monitoring Setup',
      description: 'Implement live monitoring systems for critical business metrics.'
    }
  ];

  const handleSurveyComplete = (data: any) => {
    console.log('Business analytics survey completed:', data);
    // Handle completion - could redirect or show success message
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Business Analytics Assessment
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Transform your business data into actionable insights. Get personalized recommendations 
            for analytics tools, dashboards, and strategies that drive growth and efficiency.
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
          <BusinessAnalyticsSurvey onComplete={handleSurveyComplete} />
        </div>

        {/* Benefits Section */}
        <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Why Business Analytics Matter?</CardTitle>
            <CardDescription className="text-lg">
              Turn data into your competitive advantage with the right analytics strategy
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">📊 Data-Driven Decisions</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Replace gut feelings with hard data</li>
                  <li>• Identify trends before competitors</li>
                  <li>• Optimize resource allocation</li>
                  <li>• Reduce decision-making risks</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">🎯 Performance Optimization</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Monitor KPIs in real-time</li>
                  <li>• Identify bottlenecks quickly</li>
                  <li>• Measure campaign effectiveness</li>
                  <li>• Track goal achievement</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">💰 Revenue Growth</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Understand customer behavior</li>
                  <li>• Optimize pricing strategies</li>
                  <li>• Improve sales forecasting</li>
                  <li>• Increase conversion rates</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">🔮 Future Planning</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Predict market changes</li>
                  <li>• Plan capacity requirements</li>
                  <li>• Anticipate customer needs</li>
                  <li>• Prepare for opportunities</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BusinessAnalyticsAssessmentPage;