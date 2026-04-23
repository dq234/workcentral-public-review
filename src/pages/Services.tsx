
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Building, Shield, BarChart3 } from 'lucide-react';

const Services: React.FC = () => {
  const services = [
    {
      icon: Users,
      title: 'Recruitment Management',
      description: 'AI-powered recruitment platform with candidate matching, pipeline management, and automated workflows.',
      features: ['Resume parsing', 'Candidate scoring', 'Interview scheduling', 'Offer management']
    },
    {
      icon: Building,
      title: 'Visitor Management',
      description: 'Comprehensive visitor tracking system with facial recognition, QR codes, and real-time monitoring.',
      features: ['Facial recognition', 'QR code check-in', 'Digital forms', 'Real-time tracking']
    },
    {
      icon: Shield,
      title: 'Security & Compliance',
      description: 'Enterprise-grade security features with compliance tracking and audit trails.',
      features: ['Data encryption', 'Audit logs', 'GDPR compliance', 'Role-based access']
    },
    {
      icon: BarChart3,
      title: 'Analytics & Reporting',
      description: 'Advanced analytics and reporting tools for data-driven decision making.',
      features: ['Real-time dashboards', 'Custom reports', 'Performance metrics', 'Predictive analytics']
    }
  ];

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">Our Services</h1>
          <p className="text-xl text-gray-600">Comprehensive business solutions for modern organizations</p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          {services.map((service, index) => (
            <Card key={index} className="h-full">
              <CardHeader>
                <service.icon className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle className="text-2xl">{service.title}</CardTitle>
                <CardDescription>{service.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {service.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-sm text-gray-600">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Services;
