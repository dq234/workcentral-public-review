
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Globe, Check, Mail, Layout, Users, FileText, 
  BarChart4, Calculator, Calendar, MessageSquare 
} from 'lucide-react';

interface Tool {
  title: string;
  icon: React.ReactNode;
  description: string;
  features: string[];
  link: string;
}

const ToolsGrid: React.FC = () => {
  const tools: Tool[] = [
    {
      title: "Client Management",
      icon: <Users className="h-6 w-6 text-primary" />,
      description: "Comprehensive client management and subscription system for your business.",
      features: [
        "Client profile management",
        "Subscription tracking",
        "Automated billing",
        "Communication tools"
      ],
      link: "/auth?redirect=app/tools/crm"
    },
    {
      title: "Web Development",
      icon: <Layout className="h-6 w-6 text-primary" />,
      description: "Professional website development and management tools.",
      features: [
        "Website builder",
        "Content management system",
        "E-commerce integration",
        "Analytics dashboard"
      ],
      link: "/auth?redirect=app/tools/website"
    },
    {
      title: "Email & Communication",
      icon: <Mail className="h-6 w-6 text-primary" />,
      description: "Professional email and communication tools for your business.",
      features: [
        "Professional email addresses",
        "Email marketing tools",
        "Newsletter management",
        "Team collaboration tools"
      ],
      link: "/auth?redirect=app/tools/email"
    },
    {
      title: "Accounting & Finance",
      icon: <Calculator className="h-6 w-6 text-primary" />,
      description: "Financial management tools to track expenses, revenue, and taxes.",
      features: [
        "Expense tracking",
        "Invoice generation",
        "Financial reporting",
        "Tax preparation"
      ],
      link: "/auth?redirect=app/tools/accounting"
    },
    {
      title: "HR & Attendance",
      icon: <Calendar className="h-6 w-6 text-primary" />,
      description: "Tools for managing employees, attendance, and HR needs.",
      features: [
        "Employee records",
        "Attendance tracking",
        "Leave management",
        "Performance reviews"
      ],
      link: "/auth?redirect=app/tools/hr"
    },
    {
      title: "Analytics & Reporting",
      icon: <BarChart4 className="h-6 w-6 text-primary" />,
      description: "Data analytics and business intelligence tools.",
      features: [
        "Business metrics",
        "Custom reporting",
        "Data visualization",
        "Performance tracking"
      ],
      link: "/auth?redirect=app/tools/analytics"
    }
  ];

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Complete Digital Toolkit</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Everything you need to manage and grow your business in one integrated platform.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tools.map((tool, index) => (
            <Card key={index} className="transition-all hover:shadow-md h-full flex flex-col">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  {tool.icon}
                </div>
                <CardTitle>{tool.title}</CardTitle>
                <CardDescription>
                  {tool.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <ul className="space-y-2">
                  {tool.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center">
                      <Check className="h-4 w-4 text-primary mr-2" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full" asChild>
                  <Link to={tool.link}>
                    Get Started
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ToolsGrid;
