
import React from 'react';
import { CheckCircle, TrendingUp, Shield, Clock } from 'lucide-react';

interface ContentSection {
  title: string;
  content: string;
  highlights?: string[];
}

interface ServiceBenefit {
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface ServiceContentEnhancerProps {
  serviceName: string;
  location?: string;
  sections: ContentSection[];
  benefits: ServiceBenefit[];
  stats?: {
    label: string;
    value: string;
    description: string;
  }[];
}

export const ServiceContentEnhancer: React.FC<ServiceContentEnhancerProps> = ({
  serviceName,
  location,
  sections,
  benefits,
  stats
}) => {
  const defaultBenefits: ServiceBenefit[] = [
    {
      icon: <CheckCircle className="w-6 h-6" />,
      title: "Professional Excellence",
      description: "Premium quality service with attention to detail and professional standards."
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Business Growth",
      description: "Solutions designed to scale with your business and support long-term success."
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Secure & Compliant",
      description: "Full regulatory compliance and secure handling of all business processes."
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Fast Processing",
      description: "Quick turnaround times without compromising on quality or accuracy."
    }
  ];

  const displayBenefits = benefits.length > 0 ? benefits : defaultBenefits;

  return (
    <div className="space-y-16">
      {/* Enhanced Content Sections */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-start">
              {sections.map((section, index) => (
                <div key={index} className="space-y-6">
                  <h2 className="text-2xl font-bold">{section.title}</h2>
                  <div className="prose prose-lg max-w-none">
                    <p className="text-muted-foreground leading-relaxed">
                      {section.content}
                    </p>
                  </div>
                  
                  {section.highlights && section.highlights.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-semibold text-lg">Key Highlights:</h3>
                      <ul className="space-y-2">
                        {section.highlights.map((highlight, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">
                Why Choose WorkCentral for {serviceName}
                {location && ` in ${location}`}?
              </h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                We provide comprehensive solutions that help your business succeed with proven results and exceptional service.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {displayBenefits.map((benefit, index) => (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                    {benefit.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{benefit.title}</h3>
                  <p className="text-muted-foreground">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      {stats && stats.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold mb-4">Our Track Record</h2>
                <p className="text-lg text-muted-foreground">
                  Numbers that demonstrate our commitment to excellence
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center p-6 bg-white rounded-lg shadow-lg">
                    <div className="text-4xl font-bold text-primary mb-2">
                      {stat.value}
                    </div>
                    <div className="text-xl font-semibold mb-2">
                      {stat.label}
                    </div>
                    <p className="text-muted-foreground">
                      {stat.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default ServiceContentEnhancer;
