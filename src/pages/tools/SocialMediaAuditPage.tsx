import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import SocialMediaAuditSurvey from '@/components/surveys/SocialMediaAuditSurvey';
import { MessageCircle, Users, TrendingUp, Target, BarChart3, Zap } from 'lucide-react';

const SocialMediaAuditPage = () => {
  const features = [
    {
      icon: BarChart3,
      title: 'Performance Analysis',
      description: 'Comprehensive analysis of your social media metrics and engagement rates.'
    },
    {
      icon: Users,
      title: 'Audience Insights',
      description: 'Deep dive into your follower demographics and behavior patterns.'
    },
    {
      icon: MessageCircle,
      title: 'Content Strategy Review',
      description: 'Evaluate your content mix and identify high-performing post types.'
    },
    {
      icon: Target,
      title: 'Competitor Benchmarking',
      description: 'Compare your performance against industry leaders and competitors.'
    },
    {
      icon: TrendingUp,
      title: 'Growth Opportunities',
      description: 'Discover untapped opportunities for audience growth and engagement.'
    },
    {
      icon: Zap,
      title: 'Optimization Recommendations',
      description: 'Get actionable recommendations to improve your social media ROI.'
    }
  ];

  const handleSurveyComplete = (data: any) => {
    console.log('Social media audit survey completed:', data);
    // Handle completion - could redirect or show success message
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Social Media Audit
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Get a comprehensive analysis of your social media presence. Discover what's working, 
            what's not, and receive actionable strategies to boost engagement and reach.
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
          <SocialMediaAuditSurvey onComplete={handleSurveyComplete} />
        </div>

        {/* Benefits Section */}
        <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Why Social Media Audits Are Essential?</CardTitle>
            <CardDescription className="text-lg">
              Make data-driven decisions to maximize your social media impact and ROI
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">📊 Performance Insights</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Track engagement metrics</li>
                  <li>• Measure reach and impressions</li>
                  <li>• Analyze content performance</li>
                  <li>• Monitor growth trends</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">🎯 Strategic Planning</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Identify best posting times</li>
                  <li>• Optimize content calendar</li>
                  <li>• Focus on high-performing platforms</li>
                  <li>• Align with business goals</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">👥 Audience Understanding</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Understand follower demographics</li>
                  <li>• Discover content preferences</li>
                  <li>• Identify engagement patterns</li>
                  <li>• Find new audience segments</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">🚀 Competitive Advantage</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Benchmark against competitors</li>
                  <li>• Identify market opportunities</li>
                  <li>• Stay ahead of trends</li>
                  <li>• Differentiate your brand</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SocialMediaAuditPage;