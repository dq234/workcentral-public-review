import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import OperationsAssessmentSurvey from '@/components/surveys/OperationsAssessmentSurvey';
import { Settings, Workflow, Timer, CheckCircle, Zap, TrendingUp } from 'lucide-react';

const OperationsAssessmentPage = () => {
  const features = [
    {
      icon: Workflow,
      title: 'Process Optimization',
      description: 'Identify inefficiencies and streamline your core business processes.'
    },
    {
      icon: Timer,
      title: 'Time & Resource Analysis',
      description: 'Discover where time and resources are being wasted in your operations.'
    },
    {
      icon: CheckCircle,
      title: 'Quality Control Assessment',
      description: 'Evaluate quality management systems and improvement opportunities.'
    },
    {
      icon: Zap,
      title: 'Automation Opportunities',
      description: 'Find tasks and processes that could benefit from automation solutions.'
    },
    {
      icon: TrendingUp,
      title: 'Performance Metrics',
      description: 'Establish KPIs and monitoring systems for operational excellence.'
    },
    {
      icon: Settings,
      title: 'System Integration',
      description: 'Optimize how your tools and systems work together for efficiency.'
    }
  ];

  const handleSurveyComplete = (data: any) => {
    console.log('Operations assessment survey completed:', data);
    // Handle completion - could redirect or show success message
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Operations Assessment
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Optimize your business operations for maximum efficiency. Get detailed analysis 
            and recommendations to streamline processes, reduce costs, and improve productivity.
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
          <OperationsAssessmentSurvey onComplete={handleSurveyComplete} />
        </div>

        {/* Benefits Section */}
        <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Why Operational Excellence Matters?</CardTitle>
            <CardDescription className="text-lg">
              Efficient operations are the foundation of sustainable business growth and profitability
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">⚡ Efficiency Gains</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Reduce process completion times</li>
                  <li>• Eliminate redundant activities</li>
                  <li>• Automate repetitive tasks</li>
                  <li>• Optimize resource utilization</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">💰 Cost Reduction</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Lower operational expenses</li>
                  <li>• Reduce waste and errors</li>
                  <li>• Minimize rework costs</li>
                  <li>• Improve budget allocation</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">📈 Quality Improvement</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Enhance product/service quality</li>
                  <li>• Increase customer satisfaction</li>
                  <li>• Reduce defect rates</li>
                  <li>• Standardize best practices</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-primary">🚀 Scalability</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Build scalable processes</li>
                  <li>• Prepare for growth</li>
                  <li>• Improve team productivity</li>
                  <li>• Create competitive advantage</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OperationsAssessmentPage;