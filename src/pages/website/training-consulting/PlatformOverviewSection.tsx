
import React from 'react';
import { GraduationCap, Brain, Bot, Users, Database, Globe } from 'lucide-react';

const PlatformOverviewSection: React.FC = () => {
  const features = [
    {
      icon: <Brain className="h-8 w-8 text-primary" />,
      title: "AI-Powered Personalization",
      description: "Automated learning paths, AI-driven skill assessments, and smart course recommendations tailored to your goals."
    },
    {
      icon: <GraduationCap className="h-8 w-8 text-primary" />,
      title: "Interactive AI Tutors",
      description: "AI-powered chatbots, virtual tutors, and mentors provide real-time feedback and assistance."
    },
    {
      icon: <Database className="h-8 w-8 text-primary" />,
      title: "Business Intelligence",
      description: "Track growth, assess performance, and optimize strategies through data-driven insights."
    },
    {
      icon: <Globe className="h-8 w-8 text-primary" />,
      title: "Training Marketplace",
      description: "Access courses from industry experts, trainers, and institutions through our comprehensive platform."
    },
    {
      icon: <Users className="h-8 w-8 text-primary" />,
      title: "Multi-Tenancy SaaS",
      description: "White-labeled platform versions for organizations to manage their in-house training needs."
    },
    {
      icon: <Bot className="h-8 w-8 text-primary" />,
      title: "API Integrations",
      description: "Seamlessly integrate with HRM systems, ERP, Microsoft Teams, Slack, and more."
    }
  ];

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">The Next Generation Training Platform</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Recraft surpasses traditional LMS platforms by integrating AI automation, interactive experiences, and advanced business intelligence.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="p-6 border rounded-lg bg-card shadow-sm hover:shadow-md transition-shadow">
              <div className="h-14 w-14 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PlatformOverviewSection;
