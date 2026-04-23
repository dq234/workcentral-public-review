import React from 'react';
import { RouteObject } from 'react-router-dom';
import RequireAuth from '@/components/auth/RequireAuth';
import AppLayout from '@/components/layout/AppLayout';
import BusinessFormationAssessmentPage from '@/pages/tools/BusinessFormationAssessmentPage';
import RecruitmentAssessmentPage from '@/pages/tools/RecruitmentAssessmentPage';
import TrainingNeedsAnalysisPage from '@/pages/tools/TrainingNeedsAnalysisPage';
import BusinessAnalyticsAssessmentPage from '@/pages/tools/BusinessAnalyticsAssessmentPage';
import OperationsAssessmentPage from '@/pages/tools/OperationsAssessmentPage';
import SocialMediaAuditPage from '@/pages/tools/SocialMediaAuditPage';
import WebDevelopmentAssessmentPage from '@/pages/tools/WebDevelopmentAssessmentPage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, Users, GraduationCap, MessageCircle, BarChart3, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

const ToolsPage = () => {
  const tools = [
    {
      title: 'Business Formation Assessment',
      description: 'AI-powered business structure recommendations and formation roadmap',
      icon: Building2,
      path: '/tools/business-formation',
      color: 'from-blue-500 to-blue-600',
      status: 'available'
    },
    {
      title: 'Recruitment Survey',
      description: 'Hiring needs assessment and recruitment strategy recommendations',
      icon: Users,
      path: '/tools/recruitment',
      color: 'from-green-500 to-green-600',
      status: 'available'
    },
    {
      title: 'Training Needs Analysis',
      description: 'Skills gap analysis and personalized learning pathway recommendations',
      icon: GraduationCap,
      path: '/tools/training',
      color: 'from-purple-500 to-purple-600',
      status: 'available'
    },
    {
      title: 'Social Media Audit',
      description: 'Comprehensive social media strategy and content recommendations',
      icon: MessageCircle,
      path: '/tools/social-media',
      color: 'from-pink-500 to-pink-600',
      status: 'available'
    },
    {
      title: 'Business Analytics',
      description: 'Data-driven insights and performance optimization recommendations',
      icon: BarChart3,
      path: '/tools/analytics',
      color: 'from-indigo-500 to-indigo-600',
      status: 'available'
    },
    {
      title: 'Operations Assessment',
      description: 'Process optimization and operational efficiency analysis',
      icon: Settings,
      path: '/tools/operations',
      color: 'from-orange-500 to-orange-600',
      status: 'available'
    },
    {
      title: 'Website Development',
      description: 'Get a custom proposal for your website development needs',
      icon: Building2,
      path: '/tools/web-development',
      color: 'from-cyan-500 to-cyan-600',
      status: 'available'
    }
  ];

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Business Tools & Assessments</h1>
          <p className="text-muted-foreground text-lg">
            AI-powered surveys and assessments to help grow your business
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool, index) => (
            <Card key={index} className="group hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${tool.color} flex items-center justify-center mb-4`}>
                  <tool.icon className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-xl">{tool.title}</CardTitle>
                <CardDescription className="text-sm">
                  {tool.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {tool.status === 'available' ? (
                  <Link to={tool.path}>
                    <Button className="w-full group-hover:bg-primary/90 transition-colors">
                      Start Assessment
                    </Button>
                  </Link>
                ) : (
                  <Button variant="secondary" className="w-full" disabled>
                    Expanding
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-lg p-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Need Custom Solutions?</h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Our team can create custom assessments and surveys tailored to your specific industry 
              and business needs. Get in touch to discuss your requirements.
            </p>
            <Button size="lg" variant="outline">
              Contact Our Team
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const toolsRoutes: RouteObject[] = [
  {
    path: '/tools',
    element: (
      <RequireAuth>
        <AppLayout>
          <ToolsPage />
        </AppLayout>
      </RequireAuth>
    ),
  },
  {
    path: '/tools/business-formation',
    element: (
      <RequireAuth>
        <AppLayout>
          <BusinessFormationAssessmentPage />
        </AppLayout>
      </RequireAuth>
    ),
  },
  {
    path: '/tools/recruitment',
    element: (
      <RequireAuth>
        <AppLayout>
          <RecruitmentAssessmentPage />
        </AppLayout>
      </RequireAuth>
    ),
  },
  {
    path: '/tools/training',
    element: (
      <RequireAuth>
        <AppLayout>
          <TrainingNeedsAnalysisPage />
        </AppLayout>
      </RequireAuth>
    ),
  },
  {
    path: '/tools/analytics',
    element: (
      <RequireAuth>
        <AppLayout>
          <BusinessAnalyticsAssessmentPage />
        </AppLayout>
      </RequireAuth>
    ),
  },
  {
    path: '/tools/operations',
    element: (
      <RequireAuth>
        <AppLayout>
          <OperationsAssessmentPage />
        </AppLayout>
      </RequireAuth>
    ),
  },
  {
    path: '/tools/social-media',
    element: (
      <RequireAuth>
        <AppLayout>
          <SocialMediaAuditPage />
        </AppLayout>
      </RequireAuth>
    ),
  },
  {
    path: '/tools/web-development',
    element: (
      <AppLayout>
        <WebDevelopmentAssessmentPage />
      </AppLayout>
    ),
  },
];
