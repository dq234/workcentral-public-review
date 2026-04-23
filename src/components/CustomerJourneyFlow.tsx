import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowRight,
  Users,
  MessageCircle,
  Target,
  TrendingUp,
  Phone,
  Calendar,
  CheckCircle
} from 'lucide-react';

const CustomerJourneyFlow: React.FC = () => {
  const journeySteps = [
    {
      id: 1,
      title: "Visitor Arrives",
      description: "Anonymous visitor lands on website",
      icon: Users,
      color: "bg-blue-500",
      metrics: {
        label: "Daily Visitors",
        value: "2,431",
        change: "+12%"
      },
      features: [
        "IP geolocation tracking",
        "Device & browser detection",
        "Referrer source capture",
        "UTM parameter tracking"
      ]
    },
    {
      id: 2,
      title: "Behavior Tracking",
      description: "Real-time page views and interaction monitoring",
      icon: TrendingUp,
      color: "bg-green-500",
      metrics: {
        label: "Avg. Session",
        value: "4.2 min",
        change: "+18%"
      },
      features: [
        "Page view tracking",
        "Scroll depth analysis",
        "Time on page metrics",
        "Click heatmaps"
      ]
    },
    {
      id: 3,
      title: "AI Chat Engagement",
      description: "Smart chat widget with AI assistant",
      icon: MessageCircle,
      color: "bg-purple-500",
      metrics: {
        label: "Chat Rate",
        value: "8.5%",
        change: "+25%"
      },
      features: [
        "Intelligent lead qualification",
        "24/7 AI availability",
        "Human agent handoff",
        "Multi-language support"
      ]
    },
    {
      id: 4,
      title: "Lead Qualification",
      description: "AI scores and qualifies potential customers",
      icon: Target,
      color: "bg-orange-500",
      metrics: {
        label: "Lead Score",
        value: "High 75+",
        change: "Quality"
      },
      features: [
        "Behavioral scoring",
        "Intent detection",
        "Company enrichment",
        "Priority routing"
      ]
    },
    {
      id: 5,
      title: "Sales Handoff",
      description: "Qualified leads routed to sales team",
      icon: Phone,
      color: "bg-red-500",
      metrics: {
        label: "Conversion",
        value: "32%",
        change: "+8%"
      },
      features: [
        "CRM integration",
        "Lead scoring",
        "Activity timeline",
        "Contact enrichment"
      ]
    },
    {
      id: 6,
      title: "Customer Success",
      description: "Onboarding and relationship management",
      icon: CheckCircle,
      color: "bg-teal-500",
      metrics: {
        label: "Retention",
        value: "94%",
        change: "+5%"
      },
      features: [
        "Onboarding automation",
        "Success tracking",
        "Upsell identification",
        "Satisfaction monitoring"
      ]
    }
  ];

  const advantages = [
    {
      title: "Superior to SalesIQ",
      items: [
        "AI-powered lead scoring vs basic tracking",
        "Complete CRM integration vs limited connectivity", 
        "Custom chat flows vs generic responses",
        "Advanced analytics vs basic reporting"
      ]
    },
    {
      title: "Enterprise Features",
      items: [
        "Real-time visitor presence",
        "Advanced segmentation",
        "Predictive analytics",
        "Custom integrations"
      ]
    },
    {
      title: "Privacy & Security",
      items: [
        "GDPR compliant tracking",
        "Data encryption at rest",
        "Custom data retention",
        "Audit trail logging"
      ]
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight mb-4">
          Complete Customer Journey Solution
        </h2>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          From anonymous visitor to loyal customer - track, engage, and convert with our 
          comprehensive platform that outperforms SalesIQ and other solutions.
        </p>
      </div>

      {/* Journey Flow */}
      <div className="relative">
        <div className="grid gap-6 lg:grid-cols-3">
          {journeySteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className="relative">
                <Card className="h-full">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full ${step.color} flex items-center justify-center`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{step.title}</CardTitle>
                        <CardDescription>{step.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Metrics */}
                    <div className="mb-4 p-3 bg-muted rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">{step.metrics.label}</span>
                        <Badge variant="outline" className="text-green-600">
                          {step.metrics.change}
                        </Badge>
                      </div>
                      <div className="text-2xl font-bold mt-1">{step.metrics.value}</div>
                    </div>

                    {/* Features */}
                    <div className="space-y-2">
                      {step.features.map((feature, featureIndex) => (
                        <div key={featureIndex} className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Arrow */}
                {index < journeySteps.length - 1 && index % 3 !== 2 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                    <ArrowRight className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Advantages Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {advantages.map((advantage, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle className="text-lg">{advantage.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {advantage.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Implementation Status */}
      <Card className="bg-gradient-to-r from-primary/10 to-secondary/10">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <span>Current Implementation Status</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-semibold text-green-600 mb-2">✅ Already Implemented</h4>
              <ul className="space-y-1 text-sm">
                <li>• Visitor tracking database</li>
                <li>• Chat sessions management</li>
                <li>• Sales leads pipeline</li>
                <li>• Real-time analytics</li>
                <li>• Enterprise security</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-blue-600 mb-2">🚀 Now Available</h4>
              <ul className="space-y-1 text-sm">
                <li>• Smart chat widget</li>
                <li>• AI lead qualification</li>
                <li>• Journey analytics dashboard</li>
                <li>• Real-time visitor tracking</li>
                <li>• Advanced reporting</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Setup Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Setup Guide</CardTitle>
          <CardDescription>Get your visitor tracking and chat system running in minutes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-semibold mb-2">1. Add Chat Widget</h4>
              <p className="text-sm text-muted-foreground mb-2">
                Import and add the ChatWidget component to your website:
              </p>
              <div className="bg-muted p-3 rounded text-xs font-mono">
                {`import ChatWidget from '@/components/ChatWidget';

// Add to your layout
<ChatWidget />`}
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-2">2. Enable Analytics</h4>
              <p className="text-sm text-muted-foreground mb-2">
                Add the visitor tracking dashboard:
              </p>
              <div className="bg-muted p-3 rounded text-xs font-mono">
                {`import VisitorTrackingDashboard from 
'@/components/VisitorTrackingDashboard';

<VisitorTrackingDashboard />`}
              </div>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">🎉 You're All Set!</h4>
            <p className="text-sm text-blue-800">
              Your visitor tracking and chat system is now operational. You have a complete customer 
              journey solution that rivals enterprise platforms like SalesIQ, but with full control, 
              customization, and no monthly fees.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerJourneyFlow;