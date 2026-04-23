
import React from 'react';
import { Check, X } from 'lucide-react';

interface ComparisonFeature {
  feature: string;
  basic: boolean | string;
  standard: boolean | string;
  premium: boolean | string;
}

interface ServiceComparisonTableProps {
  title: string;
  subtitle?: string;
  features: ComparisonFeature[];
  plans: {
    basic: { name: string; price: string; description: string };
    standard: { name: string; price: string; description: string };
    premium: { name: string; price: string; description: string };
  };
  ctaText?: string;
}

export const ServiceComparisonTable: React.FC<ServiceComparisonTableProps> = ({
  title,
  subtitle,
  features,
  plans,
  ctaText = "Get Started"
}) => {
  const renderFeatureValue = (value: boolean | string) => {
    if (typeof value === 'boolean') {
      return value ? (
        <Check className="w-5 h-5 text-green-600 mx-auto" />
      ) : (
        <X className="w-5 h-5 text-red-400 mx-auto" />
      );
    }
    return <span className="text-sm text-center">{value}</span>;
  };

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">{title}</h2>
            {subtitle && (
              <p className="text-lg text-muted-foreground">{subtitle}</p>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* Header */}
            <div className="grid grid-cols-4 bg-gray-50 border-b">
              <div className="p-6">
                <h3 className="font-semibold text-lg">Features</h3>
              </div>
              <div className="p-6 text-center border-l">
                <h3 className="font-semibold text-lg">{plans.basic.name}</h3>
                <p className="text-2xl font-bold text-primary mt-2">{plans.basic.price}</p>
                <p className="text-sm text-muted-foreground mt-1">{plans.basic.description}</p>
              </div>
              <div className="p-6 text-center border-l">
                <h3 className="font-semibold text-lg">{plans.standard.name}</h3>
                <p className="text-2xl font-bold text-primary mt-2">{plans.standard.price}</p>
                <p className="text-sm text-muted-foreground mt-1">{plans.standard.description}</p>
              </div>
              <div className="p-6 text-center border-l">
                <h3 className="font-semibold text-lg">{plans.premium.name}</h3>
                <p className="text-2xl font-bold text-primary mt-2">{plans.premium.price}</p>
                <p className="text-sm text-muted-foreground mt-1">{plans.premium.description}</p>
              </div>
            </div>

            {/* Features */}
            {features.map((feature, index) => (
              <div 
                key={index}
                className={`grid grid-cols-4 border-b last:border-b-0 ${
                  index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                }`}
              >
                <div className="p-4 font-medium">
                  {feature.feature}
                </div>
                <div className="p-4 text-center border-l">
                  {renderFeatureValue(feature.basic)}
                </div>
                <div className="p-4 text-center border-l">
                  {renderFeatureValue(feature.standard)}
                </div>
                <div className="p-4 text-center border-l">
                  {renderFeatureValue(feature.premium)}
                </div>
              </div>
            ))}

            {/* CTA Buttons */}
            <div className="grid grid-cols-4 bg-gray-50 border-t">
              <div className="p-6"></div>
              <div className="p-6 text-center border-l">
                <button className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary/90 w-full">
                  {ctaText}
                </button>
              </div>
              <div className="p-6 text-center border-l">
                <button className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary/90 w-full">
                  {ctaText}
                </button>
              </div>
              <div className="p-6 text-center border-l">
                <button className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary/90 w-full">
                  {ctaText}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServiceComparisonTable;
