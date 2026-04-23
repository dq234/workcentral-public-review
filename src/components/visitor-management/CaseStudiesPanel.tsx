import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Building,
  TrendingUp,
  Clock,
  Shield,
  Users,
  Star,
  Download,
  ExternalLink
} from 'lucide-react';

export const CaseStudiesPanel = () => {
  const caseStudies = [
    {
      company: 'WorkCentral Alaka Estate',
      industry: 'Coworking Space',
      size: '150+ businesses',
      implementation: '2024',
      results: {
        visitorIncrease: '+300%',
        checkInTime: '-65%',
        securityScore: '98%',
        satisfaction: '4.9/5'
      },
      challenges: [
        'Manual visitor logging process',
        'Security compliance requirements',
        'Multiple tenant notifications',
        'Brand consistency across locations'
      ],
      solutions: [
        'Automated QR check-in system',
        'Real-time security screening',
        'Multi-tenant notification system',
        'Custom branding for each tenant'
      ],
      testimonial: "The visitor management system transformed our reception operations. What used to take 5-10 minutes now takes under 2 minutes, and our tenants love the professional impression it creates.",
      contact: "Adebayo Ogundimu, Operations Manager"
    },
    {
      company: 'TechHub Nigeria',
      industry: 'Technology Incubator',
      size: '50+ startups',
      implementation: '2024',
      results: {
        visitorIncrease: '+200%',
        checkInTime: '-70%',
        securityScore: '96%',
        satisfaction: '4.8/5'
      },
      challenges: [
        'High volume of daily visitors',
        'Security for sensitive startup data',
        'Integration with existing systems',
        'Cost-effective solution needed'
      ],
      solutions: [
        'Scalable cloud infrastructure',
        'Advanced security protocols',
        'API integration capabilities',
        '60% cost savings vs competitors'
      ],
      testimonial: "As a tech incubator, we needed a solution that was both cutting-edge and cost-effective. This platform delivered on both fronts.",
      contact: "Sarah Johnson, Facility Director"
    },
    {
      company: 'Corporate Towers Lagos',
      industry: 'Commercial Real Estate',
      size: '25 floors, 100+ companies',
      implementation: '2024',
      results: {
        visitorIncrease: '+150%',
        checkInTime: '-50%',
        securityScore: '99%',
        satisfaction: '4.7/5'
      },
      challenges: [
        'Multi-floor visitor routing',
        'Enterprise-level security requirements',
        'Integration with access control',
        'Scalability for peak hours'
      ],
      solutions: [
        'Floor-specific routing system',
        'Enterprise security compliance',
        'Seamless access control integration',
        'Auto-scaling infrastructure'
      ],
      testimonial: "The enterprise features and security compliance made this the obvious choice for our corporate environment.",
      contact: "Michael Chen, Security Manager"
    }
  ];

  const comparisonData = {
    beforeAfter: {
      avgCheckInTime: { before: '8.5 min', after: '2.1 min' },
      dailyVisitors: { before: '45', after: '120' },
      securityIncidents: { before: '12/month', after: '1/month' },
      staffTime: { before: '40hrs/week', after: '12hrs/week' }
    },
    roi: {
      monthlySavings: '$2,400',
      annualSavings: '$28,800',
      paybackPeriod: '3.2 months',
      roi: '450%'
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Success Stories & Case Studies
        </h2>
        <Button>
          <Download className="mr-2 h-4 w-4" />
          Download All Case Studies
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5" />
              Performance Improvements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(comparisonData.beforeAfter).map(([metric, data]) => (
                <div key={metric} className="text-center p-3 rounded-lg bg-muted/30">
                  <div className="text-sm font-medium mb-2">
                    {metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground">Before: {data.before}</div>
                    <div className="text-sm font-bold text-green-600">After: {data.after}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Star className="mr-2 h-5 w-5" />
              Return on Investment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(comparisonData.roi).map(([metric, value]) => (
                <div key={metric} className="text-center p-3 rounded-lg bg-gradient-to-br from-green-50 to-green-100/50">
                  <div className="text-lg font-bold text-green-900">{value}</div>
                  <div className="text-xs text-green-700">
                    {metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        {caseStudies.map((study, index) => (
          <Card key={index} className="overflow-hidden">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Building className="h-8 w-8 text-primary" />
                  <div>
                    <CardTitle className="text-xl">{study.company}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary">{study.industry}</Badge>
                      <Badge variant="outline">{study.size}</Badge>
                      <Badge variant="outline">Implemented {study.implementation}</Badge>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-3 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100/50">
                  <TrendingUp className="h-6 w-6 text-blue-600 mx-auto mb-1" />
                  <div className="text-lg font-bold text-blue-900">{study.results.visitorIncrease}</div>
                  <div className="text-xs text-blue-700">Visitor Increase</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gradient-to-br from-green-50 to-green-100/50">
                  <Clock className="h-6 w-6 text-green-600 mx-auto mb-1" />
                  <div className="text-lg font-bold text-green-900">{study.results.checkInTime}</div>
                  <div className="text-xs text-green-700">Faster Check-in</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100/50">
                  <Shield className="h-6 w-6 text-purple-600 mx-auto mb-1" />
                  <div className="text-lg font-bold text-purple-900">{study.results.securityScore}</div>
                  <div className="text-xs text-purple-700">Security Score</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100/50">
                  <Star className="h-6 w-6 text-orange-600 mx-auto mb-1" />
                  <div className="text-lg font-bold text-orange-900">{study.results.satisfaction}</div>
                  <div className="text-xs text-orange-700">User Rating</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3 text-red-700">Challenges</h4>
                  <ul className="space-y-2">
                    {study.challenges.map((challenge, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 flex-shrink-0"></div>
                        {challenge}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-3 text-green-700">Solutions Implemented</h4>
                  <ul className="space-y-2">
                    {study.solutions.map((solution, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0"></div>
                        {solution}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <blockquote className="border-l-4 border-primary pl-4 py-2 bg-muted/30 rounded-r">
                <p className="text-sm italic mb-2">"{study.testimonial}"</p>
                <footer className="text-xs text-muted-foreground">— {study.contact}</footer>
              </blockquote>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ready to Join Our Success Stories?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                See how our visitor management system can transform your operations. 
                Join 150+ businesses already using our platform.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline">
                Schedule Consultation
              </Button>
              <Button>
                Start Free Trial
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};