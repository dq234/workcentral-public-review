import React, { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle, 
  Calendar, 
  Users, 
  Settings, 
  BookOpen,
  Coffee,
  Video,
  MessageSquare,
  ArrowRight,
  Trophy,
  Gift
} from 'lucide-react';

interface OnboardingCompleteProps {
  invitation: any;
  onboardingData: any;
  completeOnboarding: () => void;
  user: any;
}

export const OnboardingComplete: React.FC<OnboardingCompleteProps> = ({
  invitation,
  onboardingData,
  completeOnboarding,
  user
}) => {
  const departmentDashboards = {
    'Sales': { route: '/internal/sales', name: 'Sales Operations HQ', color: 'text-green-600' },
    'Support': { route: '/internal/support', name: 'Support Operations', color: 'text-blue-600' },
    'Finance': { route: '/internal/finance', name: 'Finance Management', color: 'text-emerald-600' },
    'HR': { route: '/internal/hr', name: 'HR Operations HQ', color: 'text-purple-600' },
    'Legal': { route: '/internal/legal', name: 'Legal Operations HQ', color: 'text-slate-600' },
    'Executive': { route: '/internal/executive', name: 'Executive Portal', color: 'text-amber-600' }
  };

  const dashboard = departmentDashboards[invitation.department as keyof typeof departmentDashboards] || 
    { route: '/internal', name: 'Internal Operations', color: 'text-primary' };

  const quickLinks = {
    'Sales': [
      { name: 'CRM System', route: '/internal/sales', icon: Users },
      { name: 'Lead Pipeline', route: '/internal/sales', icon: Settings },
      { name: 'Sales Analytics', route: '/internal/analytics', icon: BookOpen }
    ],
    'Support': [
      { name: 'Support Queue', route: '/internal/support', icon: MessageSquare },
      { name: 'Knowledge Base', route: '/internal/support', icon: BookOpen },
      { name: 'Customer Tools', route: '/internal/support', icon: Users }
    ],
    'Finance': [
      { name: 'Financial Reports', route: '/internal/finance', icon: Settings },
      { name: 'Invoice Management', route: '/internal/finance', icon: Calendar },
      { name: 'Expense Tracking', route: '/internal/finance', icon: Users }
    ],
    'HR': [
      { name: 'Employee Directory', route: '/internal/hr', icon: Users },
      { name: 'Recruitment', route: '/internal/hr', icon: Settings },
      { name: 'Performance Reviews', route: '/internal/hr', icon: BookOpen }
    ],
    'Legal': [
      { name: 'Contract Management', route: '/internal/legal', icon: Settings },
      { name: 'Compliance Center', route: '/internal/legal', icon: BookOpen },
      { name: 'Legal Documents', route: '/internal/legal', icon: Users }
    ],
    'Executive': [
      { name: 'Company Analytics', route: '/internal/analytics', icon: Settings },
      { name: 'Strategic Planning', route: '/internal/executive', icon: BookOpen },
      { name: 'Executive Dashboard', route: '/internal/executive', icon: Users }
    ]
  };

  const links = quickLinks[invitation.department as keyof typeof quickLinks] || [];

  const nextSteps = [
    {
      title: 'Meet Your Team',
      description: 'Schedule introductory meetings with your team members',
      action: 'Schedule Meetings',
      icon: Users,
      priority: 'high'
    },
    {
      title: 'Set Up Your Workspace',
      description: 'Configure your tools and personalize your workspace',
      action: 'Customize Workspace',
      icon: Settings,
      priority: 'medium'
    },
    {
      title: 'Complete Training Modules',
      description: 'Access role-specific training materials and certifications',
      action: 'Start Training',
      icon: BookOpen,
      priority: 'medium'
    },
    {
      title: 'Join Team Meetings',
      description: 'Attend your first department standup and team meetings',
      action: 'View Calendar',
      icon: Calendar,
      priority: 'high'
    }
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <Trophy className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Welcome to the Team!</h1>
          <p className="text-xl text-muted-foreground">
            Onboarding complete - you're ready to get started, {invitation.first_name}!
          </p>
        </div>

        {/* Completion Summary */}
        <Card className="mb-8 border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-center space-x-8">
              <div className="text-center">
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="font-medium">Profile Complete</p>
              </div>
              <div className="text-center">
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="font-medium">Tools Configured</p>
              </div>
              <div className="text-center">
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="font-medium">Permissions Set</p>
              </div>
              <div className="text-center">
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="font-medium">Compliance Done</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Your Dashboard */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Your Dashboard
              </CardTitle>
              <CardDescription>
                Access your department-specific workspace
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 border rounded-lg bg-muted/50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className={`font-medium ${dashboard.color}`}>{dashboard.name}</h3>
                  <Badge variant="outline">{invitation.department}</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Your personalized workspace with {invitation.department.toLowerCase()}-specific tools and metrics.
                </p>
                <Button onClick={completeOnboarding} className="w-full">
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Go to Dashboard
                </Button>
              </div>

              {links.length > 0 && (
                <div>
                  <h4 className="font-medium mb-3">Quick Access</h4>
                  <div className="space-y-2">
                    {links.map((link, index) => (
                      <div key={index} className="flex items-center space-x-3 p-2 rounded hover:bg-muted/50">
                        <link.icon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{link.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Your First Week
              </CardTitle>
              <CardDescription>
                Recommended next steps to get you up to speed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {nextSteps.map((step, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 border rounded-lg">
                    <div className={`p-2 rounded-full ${step.priority === 'high' ? 'bg-red-100' : 'bg-blue-100'}`}>
                      <step.icon className={`h-4 w-4 ${step.priority === 'high' ? 'text-red-600' : 'text-blue-600'}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium">{step.title}</h4>
                        <Badge variant={step.priority === 'high' ? 'destructive' : 'secondary'} className="text-xs">
                          {step.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{step.description}</p>
                      <Button variant="ghost" size="sm" className="h-8 px-2">
                        {step.action}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Welcome Message */}
        <Card className="mt-8 border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <Gift className="h-6 w-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-blue-900 mb-2">Welcome Package</h3>
                <p className="text-blue-800 mb-4">
                  Your manager will be in touch within 24 hours to schedule your first meeting and provide your welcome package. 
                  In the meantime, feel free to explore your dashboard and familiarize yourself with the tools.
                </p>
                <div className="flex items-center space-x-4 text-sm text-blue-700">
                  <div className="flex items-center space-x-1">
                    <Coffee className="h-4 w-4" />
                    <span>Coffee chat with team</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Video className="h-4 w-4" />
                    <span>Virtual office tour</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <BookOpen className="h-4 w-4" />
                    <span>Resource library access</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Final CTA */}
        <div className="text-center mt-8">
          <p className="text-muted-foreground mb-4">
            Ready to start your journey at WorkCentral?
          </p>
          <Button onClick={completeOnboarding} size="lg" className="min-w-[200px]">
            <ArrowRight className="h-5 w-5 mr-2" />
            Enter WorkCentral
          </Button>
        </div>
      </div>
    </div>
  );
};