import { Card, CardContent } from "@/components/ui/card";
import { Users, Heart, Cpu, DollarSign, Calendar, MapPin, Zap } from "lucide-react";

const metrics = [
  {
    icon: Users,
    value: "150+",
    label: "Active Clients",
    description: "Trusted by leading businesses"
  },
  {
    icon: Heart,
    value: "95%",
    label: "Customer Satisfaction",
    description: "Consistently high ratings"
  },
  {
    icon: Cpu,
    value: "94%",
    label: "AI Prediction Accuracy",
    description: "Industry-leading technology"
  },
  {
    icon: DollarSign,
    value: "2,500+",
    label: "Businesses Supported",
    description: "Trusted by ambitious companies"
  },
  {
    icon: Calendar,
    value: "10+",
    label: "Years in Business",
    description: "Founded in 2015"
  },
  {
    icon: MapPin,
    value: "5",
    label: "Locations",
    description: "Nigeria + USA operations"
  },
  {
    icon: Zap,
    value: "99.99%",
    label: "Platform Uptime",
    description: "Enterprise-grade reliability"
  }
];

export const TractionMetrics = () => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">Proven Track Record</h2>
        <p className="text-muted-foreground">
          A decade of excellence in business solutions
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6 text-center">
                <Icon className="h-8 w-8 text-primary mx-auto mb-3" />
                <div className="text-4xl font-bold text-primary mb-2">{metric.value}</div>
                <div className="font-semibold text-sm mb-1">{metric.label}</div>
                <div className="text-xs text-muted-foreground">{metric.description}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
