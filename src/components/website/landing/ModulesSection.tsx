
import { motion } from "framer-motion";
import { CircleCheck, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const modules = [
  {
    title: "CRM & Sales",
    description: "AI-powered customer relationship management",
    features: ["Lead Management", "AI Sales Predictions", "Email Automation"],
  },
  {
    title: "ERP System",
    description: "Complete enterprise resource planning suite",
    features: ["Inventory Management", "Supply Chain", "Asset Tracking"],
  },
  {
    title: "HR & Payroll",
    description: "Comprehensive human resource management",
    features: ["Payroll Processing", "Leave Management", "Performance Tracking"],
  },
];

export const ModulesSection = () => {
  const navigate = useNavigate();

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Everything You Need to Grow
          </h2>
          <p className="text-xl text-gray-600">
            One platform, unlimited possibilities
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {modules.map((module, index) => (
            <motion.div
              key={module.title}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.2 }}
              viewport={{ once: true }}
            >
              <Card className="p-6 h-full hover:shadow-lg transition-shadow">
                <h3 className="text-xl font-semibold mb-3">{module.title}</h3>
                <p className="text-gray-600 mb-4">{module.description}</p>
                <ul className="space-y-2">
                  {module.features.map((feature) => (
                    <li key={feature} className="flex items-center text-gray-700">
                      <CircleCheck className="h-5 w-5 text-bizavest-blue mr-2" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button
            size="lg"
            className="bg-bizavest-blue hover:bg-bizavest-blue/90"
            onClick={() => navigate("/modules")}
          >
            View All Modules <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </section>
  );
};
