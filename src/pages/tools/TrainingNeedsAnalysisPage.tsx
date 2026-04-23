import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import TrainingNeedsSurvey from '@/components/surveys/TrainingNeedsSurvey';
import { GraduationCap, Target, TrendingUp, Users, BookOpen, Award } from 'lucide-react';

const TrainingNeedsAnalysisPage = () => {
  const features = [
    {
      icon: Target,
      title: 'Skills Gap Analysis',
      description: 'Identify critical skill gaps across your organization and teams.'
    },
    {
      icon: TrendingUp,
      title: 'Performance Impact Assessment',
      description: 'Understand how training needs affect current performance metrics.'
    },
    {
      icon: Users,
      title: 'Role-Based Training Plans',
      description: 'Get customized training recommendations for different roles and levels.'
    },
    {
      icon: BookOpen,
      title: 'Learning Pathway Design',
      description: 'Receive structured learning paths with progressive skill development.'
    },
    {
      icon: Award,
      title: 'Certification Recommendations',
      description: 'Discover relevant certifications and credentials for your industry.'
    },
    {
      icon: GraduationCap,
      title: 'Training ROI Projections',
      description: 'Estimate the return on investment for proposed training programs.'
    }
  ];

  const handleSurveyComplete = (data: any) => {
    console.log('Training needs survey completed:', data);
    // Handle completion - could redirect or show success message
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Training Needs Analysis
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Identify skill gaps, design learning pathways, and create targeted training programs 
            that drive performance and career development across your organization.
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
          <TrainingNeedsSurvey onComplete={handleSurveyComplete} />
        </div>

        {/* Benefits Section */}
        <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Why Invest in Training Needs Analysis?</CardTitle>
            <CardDescription className="text-lg">
              Make data-driven decisions about employee development and organizational growth
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">🎯 Strategic Focus</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Align training with business objectives</li>
                  <li>• Prioritize high-impact skill development</li>
                  <li>• Focus resources on critical gaps</li>
                  <li>• Create measurable learning outcomes</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">📈 Performance Improvement</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Boost individual productivity</li>
                  <li>• Enhance team collaboration</li>
                  <li>• Reduce performance gaps</li>
                  <li>• Accelerate career progression</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">💰 Cost Optimization</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Avoid unnecessary training costs</li>
                  <li>• Maximize training ROI</li>
                  <li>• Reduce employee turnover</li>
                  <li>• Improve retention rates</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">🚀 Future Readiness</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Prepare for industry changes</li>
                  <li>• Build adaptable workforce</li>
                  <li>• Foster innovation mindset</li>
                  <li>• Create learning culture</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TrainingNeedsAnalysisPage;