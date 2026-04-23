import React from 'react';
import { EnhancedButton } from "@/components/ui/enhanced-button";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { CheckCircle, Star, ArrowRight, Building2, Users, Shield } from 'lucide-react';

const PricingSection = () => {
  const consultationPackages = [
    {
      name: "Basic Consultation",
      price: "₦150,000",
      period: "one-time",
      description: "Essential office planning consultation for small teams",
      features: [
        "2-hour consultation session",
        "Basic space planning advice",
        "Location recommendations",
        "Digital consultation report",
        "Email support for 30 days"
      ],
      icon: Building2,
      popular: false,
      color: "border-gray-200"
    },
    {
      name: "Comprehensive Advisory",
      price: "₦400,000",
      period: "package",
      description: "Complete office strategy and implementation guidance",
      features: [
        "Full-day consultation workshop",
        "Detailed space optimization plan",
        "Location analysis & site visits",
        "Technology infrastructure planning",
        "Implementation timeline & checklist",
        "90-day follow-up support",
        "Priority support access"
      ],
      icon: Users,
      popular: true,
      color: "border-primary"
    },
    {
      name: "Enterprise Solutions",
      price: "Custom",
      period: "quote",
      description: "Tailored workspace strategy for large organizations",
      features: [
        "Multi-location planning",
        "Executive workspace design",
        "Change management consultation",
        "Employee experience planning",
        "Ongoing advisory partnership",
        "24/7 priority support",
        "Quarterly strategy reviews"
      ],
      icon: Shield,
      popular: false,
      color: "border-secondary"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Office Advisory Investment Plans
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Choose the consultation package that best fits your workspace planning needs. 
            All packages include strategic guidance from certified workspace consultants.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {consultationPackages.map((pkg, index) => {
            const Icon = pkg.icon;
            return (
              <div
                key={index}
                className={`relative bg-white rounded-2xl border-2 ${pkg.color} p-8 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 animate-fade-in ${
                  pkg.popular ? 'scale-105 shadow-xl' : ''
                }`}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* Popular Badge */}
                {pkg.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2">
                      <Star className="h-4 w-4" />
                      Most Popular
                    </div>
                  </div>
                )}

                {/* Header */}
                <div className="text-center mb-8">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${
                    pkg.popular 
                      ? 'from-primary/20 to-secondary/20' 
                      : 'from-gray-100 to-gray-50'
                  } flex items-center justify-center`}>
                    <Icon className={`h-8 w-8 ${
                      pkg.popular ? 'text-primary' : 'text-gray-600'
                    }`} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{pkg.name}</h3>
                  <p className="text-gray-600 text-sm mb-4">{pkg.description}</p>
                  <div className="mb-2">
                    <span className={`text-4xl font-bold ${
                      pkg.popular ? 'text-primary' : 'text-gray-900'
                    }`}>
                      {pkg.price}
                    </span>
                    {pkg.period !== 'quote' && (
                      <span className="text-gray-500 text-sm ml-2">/ {pkg.period}</span>
                    )}
                  </div>
                </div>

                {/* Features */}
                <ul className="space-y-4 mb-8">
                  {pkg.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3">
                      <CheckCircle className={`h-5 w-5 mt-0.5 ${
                        pkg.popular ? 'text-primary' : 'text-green-500'
                      } flex-shrink-0`} />
                      <span className="text-gray-600 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <div className="mt-auto">
                  {pkg.popular ? (
                    <EnhancedButton 
                      variant="cta"
                      size="lg"
                      className="w-full"
                      asChild
                    >
                      <Link to="/auth?signup=true">
                        Get Started
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </EnhancedButton>
                  ) : (
                    <Button 
                      variant="outline"
                      size="lg"
                      className="w-full border-2 hover:bg-primary hover:text-white hover:border-primary transition-all duration-300"
                      asChild
                    >
                      <Link to="/contact">
                        {pkg.price === 'Custom' ? 'Get Quote' : 'Choose Plan'}
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Trust Section */}
        <div className="mt-16 text-center">
          <div className="inline-block bg-white/90 backdrop-blur-md border border-gray-200/50 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Star className="h-5 w-5 text-yellow-500" />
              <span className="font-semibold text-gray-900">Money-Back Guarantee</span>
            </div>
            <p className="text-sm text-gray-600 max-w-md mx-auto">
              If you're not completely satisfied with our consultation within 7 days, 
              we'll refund your investment completely.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;