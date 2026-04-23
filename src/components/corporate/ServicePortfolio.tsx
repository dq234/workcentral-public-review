import { Building, FileText, Cpu, Briefcase, Lightbulb } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const services = [
  {
    icon: Building,
    title: "Workspace Solutions",
    description: "Premium coworking spaces, virtual offices, and meeting rooms across Nigeria",
    features: [
      "Coworking Spaces: ₦30,000-50,000/month",
      "Virtual Office: ₦15,000/month",
      "Meeting Rooms: ₦5,000/hour",
      "Available in Lagos (3), Port Harcourt, Abuja and in over 50+ cities in the world with our strategic partnerships"
    ],
    badge: "Most Popular"
  },
  {
    icon: FileText,
    title: "Business Setup Services",
    description: "Fast-track business registration and compliance services",
    features: [
      "Business Name: ₦25,000 (1 week)",
      "Limited Company: ₦100,000 (2 weeks)",
      "US Incorporation: $500 (3-4 weeks)",
      "Compliance & Licenses: From ₦50,000"
    ],
    badge: "Fastest Turnaround"
  },
  {
    icon: Cpu,
    title: "Digital Tools Platform",
    description: "Comprehensive business management software suite for modern enterprises",
    features: [
      "CRM (Customer Relationship Management)",
      "Finance & Accounting Software",
      "HRM (Human Resource Management)",
      "Project Management & ERP",
      "Visitor Management System",
      "Document Management",
      "Analytics & Reporting"
    ],
    badge: "AI-Powered"
  },
  {
    icon: Briefcase,
    title: "Professional Services",
    description: "End-to-end business support from legal to HR",
    features: [
      "Legal Services",
      "Accounting & Bookkeeping",
      "HR Consulting",
      "Business Advisory"
    ],
    badge: "Expert Team"
  },
  {
    icon: Lightbulb,
    title: "Consulting Services",
    description: "Strategic guidance to scale and transform your business",
    features: [
      "Business Re-engineering",
      "Design-thinking Workshops",
      "Operational Efficiency",
      "Risk & Compliance Management",
      "Market Expansion Strategy",
      "Incubation Services"
    ],
    badge: "Growth Focus"
  }
];

export const ServicePortfolio = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Our Solutions</h2>
        <p className="text-muted-foreground max-w-3xl">
          From transforming your startup idea into reality through advisory and incorporation services, 
          to providing workspace and comprehensive business tools, to helping you scale through consulting 
          and market expansion—we support your complete business journey.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {services.map((service) => {
          const Icon = service.icon;
          return (
            <Card key={service.title} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <Icon className="h-10 w-10 text-primary mb-4" />
                  <Badge variant="secondary">{service.badge}</Badge>
                </div>
                <CardTitle>{service.title}</CardTitle>
                <CardDescription>{service.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <span className="text-primary mt-1">•</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
