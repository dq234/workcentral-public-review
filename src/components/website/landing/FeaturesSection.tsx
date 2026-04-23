
import { motion } from "framer-motion";
import { Brain, Globe, Building2, Shield, ChartBar, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  {
    icon: <Brain className="h-8 w-8 text-secondary mb-4" />,
    title: "AI-Powered Automation",
    description: "Transform your business operations with intelligent automation and AI-driven insights.",
  },
  {
    icon: <Globe className="h-8 w-8 text-accent mb-4" />,
    title: "Local Market Focus",
    description: "Tailored for African and emerging markets with local payment, tax, and compliance support.",
  },
  {
    icon: <Building2 className="h-8 w-8 text-primary mb-4" />,
    title: "All-in-One Solution",
    description: "Integrate CRM, ERP, HR, and more in a single, unified platform.",
  },
  {
    icon: <Shield className="h-8 w-8 text-secondary mb-4" />,
    title: "Enterprise Security",
    description: "Bank-grade security with local compliance and data protection.",
  },
  {
    icon: <ChartBar className="h-8 w-8 text-accent mb-4" />,
    title: "Smart Analytics",
    description: "Real-time insights and AI-powered forecasting for better decisions.",
  },
  {
    icon: <Zap className="h-8 w-8 text-primary mb-4" />,
    title: "Rapid Deployment",
    description: "Quick setup and seamless onboarding for your entire team.",
  },
];

export const FeaturesSection = () => {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Why Choose WorkCentral?
          </h2>
          <p className="text-xl text-gray-600">
            The complete business management platform designed for emerging markets
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              viewport={{ once: true }}
            >
              <Card className="p-6 h-full hover:shadow-lg transition-shadow">
                <div className="text-center">
                  {feature.icon}
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
