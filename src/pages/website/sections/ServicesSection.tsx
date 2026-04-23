
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Users, MapPin, Briefcase, GraduationCap, Globe, FileText, Pause } from 'lucide-react';

const services = [
  {
    icon: <Building2 className="h-8 w-8 text-primary" />,
    title: "Private Offices",
    description: "Fully furnished private office suites for teams of all sizes in premium locations",
    link: "/services/physical-office",
    features: ["Flexible Terms", "All-Inclusive Pricing", "24/7 Access"],
    badge: "Popular"
  },
  {
    icon: <Users className="h-8 w-8 text-primary" />,
    title: "Meeting & Training Rooms",
    description: "Professional meeting and training rooms by the hour with full AV equipment",
    link: "/services/meeting-training-rooms",
    features: ["Projectors & Screens", "Video Conferencing", "Catering Available"],
    badge: "Book Now"
  },
  {
    icon: <MapPin className="h-8 w-8 text-primary" />,
    title: "Virtual Office",
    description: "Professional business addresses in prime Lagos and Abuja locations",
    link: "/services/virtual-office",
    features: ["Business Address", "Mail Handling", "Meeting Room Credits"],
    badge: null
  },
  {
    icon: <Briefcase className="h-8 w-8 text-primary" />,
    title: "Recruitment Services",
    description: "End-to-end recruitment and staffing solutions for your business",
    link: "/services/recruitment",
    features: ["Executive Search", "Contract Staffing", "Background Checks"],
    badge: null
  },
  {
    icon: <GraduationCap className="h-8 w-8 text-primary" />,
    title: "Training & Consulting",
    description: "Professional development and business consulting services",
    link: "/services/training",
    features: ["Corporate Training", "Leadership Programs", "Custom Workshops"],
    badge: null
  },
  {
    icon: <Globe className="h-8 w-8 text-primary" />,
    title: "Business Management Software",
    description: "All-in-one business tools powered by Bizavest for modern enterprises",
    link: "/solutions/business-management-software",
    features: ["CRM & Invoicing", "HR Management", "Project Tracking"],
    badge: "New"
  },
  {
    icon: <FileText className="h-8 w-8 text-muted-foreground" />,
    title: "Company Registration",
    description: "CAC registration and business setup services",
    link: "/business-setup-paused",
    features: ["Currently Paused", "Join Waitlist"],
    badge: "Paused",
    paused: true
  }
];

const ServicesSection: React.FC = () => {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Complete Workspace & Business Solutions</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Everything you need to work, grow, and succeed in Nigeria - premium spaces, talent, and tools
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <Card 
              key={index} 
              className={`h-full hover:shadow-lg transition-shadow ${service.paused ? 'opacity-70 bg-muted/30' : ''}`}
            >
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    {service.icon}
                    <CardTitle className="text-xl">{service.title}</CardTitle>
                  </div>
                  {service.badge && (
                    <Badge 
                      variant={service.paused ? "secondary" : "default"}
                      className={service.badge === "Paused" ? "bg-muted text-muted-foreground" : ""}
                    >
                      {service.badge === "Paused" && <Pause className="h-3 w-3 mr-1" />}
                      {service.badge}
                    </Badge>
                  )}
                </div>
                <CardDescription className="text-base">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-4">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center text-sm text-muted-foreground">
                      <span className={`w-2 h-2 rounded-full mr-2 ${service.paused ? 'bg-muted-foreground' : 'bg-primary'}`}></span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button 
                  asChild 
                  className="w-full" 
                  variant={service.paused ? "outline" : "default"}
                >
                  <Link to={service.link}>
                    {service.paused ? "Join Waitlist" : "Learn More"}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
