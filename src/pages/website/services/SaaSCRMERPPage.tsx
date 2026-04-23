import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { 
  Database, 
  BarChart3, 
  Users, 
  Settings, 
  Cloud, 
  Shield, 
  CheckCircle, 
  ArrowRight, 
  Clock, 
  Award,
  Star,
  Zap,
  Building2,
  TrendingUp,
  Workflow,
  DollarSign,
  FileText,
  UserCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import heroImage from "@/assets/saas-crm-erp-hero.jpg";

const SaaSCRMERPPage: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState('saas');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();

  const handleGetStarted = () => {
    if (user) {
      redirectToDashboard();
    } else {
      navigate('/auth');
    }
  };

  const services = [
    {
      icon: Cloud,
      title: "SaaS Development",
      description: "Build scalable software-as-a-service platforms with multi-tenancy and subscription models.",
      features: ["Multi-tenant Architecture", "Subscription Management", "API-first Design", "Auto Scaling"]
    },
    {
      icon: Users,
      title: "CRM Implementation",
      description: "Customer relationship management systems to streamline sales and customer interactions.",
      features: ["Lead Management", "Sales Pipeline", "Customer Analytics", "Communication Tools"]
    },
    {
      icon: Database,
      title: "ERP Solutions",
      description: "Enterprise resource planning systems to integrate and automate business processes.",
      features: ["Financial Management", "Inventory Control", "HR Management", "Reporting & Analytics"]
    },
    {
      icon: BarChart3,
      title: "Business Intelligence",
      description: "Advanced analytics and reporting tools to make data-driven business decisions.",
      features: ["Real-time Dashboards", "Predictive Analytics", "Custom Reports", "Data Visualization"]
    },
    {
      icon: Workflow,
      title: "Process Automation",
      description: "Automate repetitive tasks and workflows to increase efficiency and reduce errors.",
      features: ["Workflow Builder", "Task Automation", "Integration Hub", "Custom Triggers"]
    },
    {
      icon: Shield,
      title: "Security & Compliance",
      description: "Enterprise-grade security measures and compliance with industry standards.",
      features: ["Data Encryption", "Access Controls", "Audit Trails", "Compliance Reporting"]
    }
  ];

  const solutionTypes = [
    {
      id: 'saas',
      title: 'SaaS Platforms',
      icon: Cloud,
      features: [
        'Multi-tenant architecture',
        'Subscription billing',
        'User management',
        'API ecosystem',
        'White-label options',
        'Analytics & reporting'
      ]
    },
    {
      id: 'crm',
      title: 'CRM Systems',
      icon: Users,
      features: [
        'Contact management',
        'Sales pipeline',
        'Email integration',
        'Lead scoring',
        'Customer analytics',
        'Mobile access'
      ]
    },
    {
      id: 'erp',
      title: 'ERP Solutions',
      icon: Database,
      features: [
        'Financial management',
        'Inventory tracking',
        'Human resources',
        'Supply chain',
        'Project management',
        'Compliance tools'
      ]
    }
  ];

  const implementationProcess = [
    {
      step: 1,
      title: "Requirements Analysis",
      description: "Deep dive into your business processes, needs, and objectives",
      duration: "2-3 weeks"
    },
    {
      step: 2,
      title: "System Design",
      description: "Architect the solution with scalability and integration in mind",
      duration: "3-4 weeks"
    },
    {
      step: 3,
      title: "Development & Testing",
      description: "Build the system with continuous testing and quality assurance",
      duration: "8-16 weeks"
    },
    {
      step: 4,
      title: "Deployment & Training",
      description: "Launch the system and train your team for optimal usage",
      duration: "2-4 weeks"
    },
    {
      step: 5,
      title: "Support & Optimization",
      description: "Ongoing maintenance, updates, and performance optimization",
      duration: "Ongoing"
    }
  ];

  const pricingPlans = [
    {
      name: "Starter Implementation",
      price: "$25,000",
      duration: "12-16 weeks",
      description: "Basic SaaS/CRM/ERP setup for small to medium businesses",
      features: [
        "Core module implementation",
        "Basic customization",
        "Standard integrations",
        "User training (up to 10 users)",
        "3 months support",
        "Documentation"
      ],
      popular: false
    },
    {
      name: "Professional Solution",
      price: "$75,000",
      duration: "20-24 weeks",
      description: "Comprehensive implementation with custom features",
      features: [
        "Full system implementation",
        "Custom workflows",
        "Advanced integrations",
        "User training (up to 50 users)",
        "6 months support",
        "Performance optimization",
        "Mobile app access",
        "Custom reporting"
      ],
      popular: true
    },
    {
      name: "Enterprise Platform",
      price: "Custom",
      duration: "6+ months",
      description: "Large-scale implementation with enterprise features",
      features: [
        "Multi-location setup",
        "Advanced customization",
        "Enterprise integrations",
        "Unlimited user training",
        "12 months support",
        "Dedicated support team",
        "Custom development",
        "24/7 monitoring"
      ],
      popular: false
    }
  ];

  const integrations = [
    { name: "Salesforce", category: "CRM" },
    { name: "HubSpot", category: "Marketing" },
    { name: "QuickBooks", category: "Accounting" },
    { name: "Slack", category: "Communication" },
    { name: "Microsoft 365", category: "Productivity" },
    { name: "Zapier", category: "Automation" },
    { name: "Stripe", category: "Payments" },
    { name: "Mailchimp", category: "Email Marketing" }
  ];

  const testimonials = [
    {
      name: "Robert Smith",
      position: "Operations Director",
      company: "Manufacturing Plus",
      content: "The ERP implementation streamlined our entire operation. We've seen 40% reduction in processing time and significant cost savings.",
      rating: 5
    },
    {
      name: "Lisa Wang",
      position: "Sales Director",
      company: "TechSales Corp",
      content: "Our new CRM system has transformed how we manage leads and customers. Sales productivity increased by 60% in the first quarter.",
      rating: 5
    },
    {
      name: "Carlos Rodriguez",
      position: "CEO",
      company: "CloudFirst Solutions",
      content: "They built our SaaS platform from scratch. The multi-tenant architecture scales perfectly and our customers love the user experience.",
      rating: 5
    }
  ];

  return (
    <WebsiteLayout>
      <Helmet>
        <title>SaaS, CRM & ERP Implementation Services | WorkCentral</title>
        <meta 
          name="description" 
          content="Professional SaaS platform development, CRM implementation, and ERP solutions. Streamline business processes with custom enterprise software solutions." 
        />
        <meta name="keywords" content="SaaS development, CRM implementation, ERP solutions, business software, enterprise systems, process automation" />
        <link rel="canonical" href="https://workcentral.io/services/saas-crm-erp" />
      </Helmet>
      
      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-primary via-primary-glow to-accent min-h-[90vh] flex items-center overflow-hidden">
          <div className="absolute inset-0 bg-black/20"></div>
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${heroImage})` }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-transparent"></div>
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <Badge className="mb-6 bg-white/20 text-white border-white/30 text-lg py-2 px-4">
                  <Database className="w-5 h-5 mr-2" />
                  Enterprise Solutions
                </Badge>
                
                <h1 className="text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
                  SaaS, CRM &
                  <span className="block text-accent">ERP Solutions</span>
                </h1>
                
                <p className="text-xl lg:text-2xl text-white/90 mb-8 max-w-3xl leading-relaxed">
                  Transform your business operations with custom SaaS platforms, comprehensive CRM systems, 
                  and integrated ERP solutions that scale with your growth.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-6">
                  <Button 
                    size="lg" 
                    className="bg-white text-primary hover:bg-white/90 text-lg py-4 px-8"
                    onClick={handleGetStarted}
                  >
                    <Zap className="w-5 h-5 mr-2" />
                    Start Implementation
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-white border-white hover:bg-white/10 text-lg py-4 px-8"
                    asChild
                  >
                    <Link to="/contact?service=saas-crm-erp">Schedule Consultation</Link>
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  Our Services
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Enterprise Software Solutions</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Comprehensive business software development and implementation services 
                  to streamline operations and drive digital transformation.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {services.map((service, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <Card className="h-full hover:shadow-lg transition-shadow border-muted">
                      <CardHeader>
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                          <service.icon className="w-6 h-6 text-primary" />
                        </div>
                        <CardTitle className="text-xl">{service.title}</CardTitle>
                        <CardDescription>{service.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {service.features.map((feature, idx) => (
                            <li key={idx} className="flex items-center text-sm">
                              <CheckCircle className="w-4 h-4 text-primary mr-2 flex-shrink-0" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Solution Types Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  Solution Types
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Choose Your Solution</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Select the type of system that best fits your business needs and objectives.
                </p>
              </div>

              <div className="flex justify-center mb-8">
                <div className="flex bg-muted rounded-lg p-1">
                  {solutionTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setSelectedTab(type.id)}
                      className={`px-6 py-3 rounded-md text-sm font-medium transition-colors ${
                        selectedTab === type.id
                          ? 'bg-primary text-white'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {type.title}
                    </button>
                  ))}
                </div>
              </div>

              {solutionTypes.map((type) => (
                selectedTab === type.id && (
                  <motion.div
                    key={type.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Card className="max-w-4xl mx-auto">
                      <CardHeader className="text-center">
                        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                          <type.icon className="w-8 h-8 text-primary" />
                        </div>
                        <CardTitle className="text-2xl">{type.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-2 gap-4">
                          {type.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center">
                              <CheckCircle className="w-5 h-5 text-primary mr-3 flex-shrink-0" />
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              ))}
            </div>
          </div>
        </section>

        {/* Implementation Process Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  Our Process
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Implementation Methodology</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Our proven implementation process ensures successful deployment 
                  and user adoption of your new business systems.
                </p>
              </div>

              <div className="grid md:grid-cols-5 gap-6">
                {implementationProcess.map((process, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="text-center"
                  >
                    <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white text-lg font-bold mx-auto mb-4">
                      {process.step}
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{process.title}</h3>
                    <p className="text-muted-foreground text-sm mb-2">{process.description}</p>
                    <div className="flex items-center justify-center text-xs text-primary">
                      <Clock className="w-3 h-3 mr-1" />
                      {process.duration}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Integrations Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  Integrations
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Seamless Integrations</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Connect your systems with popular business tools and platforms 
                  for a unified workflow experience.
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {integrations.map((integration, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    viewport={{ once: true }}
                  >
                    <Card className="text-center p-4 hover:shadow-md transition-shadow">
                      <CardContent className="p-0">
                        <div className="font-semibold text-sm">{integration.name}</div>
                        <div className="text-xs text-muted-foreground mt-1">{integration.category}</div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  Investment
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Implementation Packages</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Comprehensive packages that include system setup, customization, 
                  training, and ongoing support for your business needs.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {pricingPlans.map((plan, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <Card className={`h-full relative ${plan.popular ? 'border-primary shadow-lg' : 'border-muted'}`}>
                      {plan.popular && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                          <Badge className="bg-primary text-white px-4 py-1">
                            Most Popular
                          </Badge>
                        </div>
                      )}
                      <CardHeader className="text-center">
                        <CardTitle className="text-2xl">{plan.name}</CardTitle>
                        <div className="text-3xl font-bold text-primary my-4">{plan.price}</div>
                        <CardDescription className="text-lg">{plan.duration}</CardDescription>
                        <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-3 mb-8">
                          {plan.features.map((feature, idx) => (
                            <li key={idx} className="flex items-start">
                              <CheckCircle className="w-5 h-5 text-primary mr-3 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <Button 
                          className="w-full" 
                          variant={plan.popular ? "default" : "outline"}
                          asChild
                        >
                          <Link to={`/contact?service=saas-crm-erp&package=${plan.name.toLowerCase().replace(' ', '-')}`}>
                            Get Started
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  Success Stories
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Implementation Success</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  See how our SaaS, CRM, and ERP implementations have transformed 
                  business operations and driven measurable results.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {testimonials.map((testimonial, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <Card className="h-full">
                      <CardContent className="p-6">
                        <div className="flex mb-4">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                          ))}
                        </div>
                        <blockquote className="text-muted-foreground mb-6 italic">
                          "{testimonial.content}"
                        </blockquote>
                        <div className="border-t pt-4">
                          <div className="font-semibold">{testimonial.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {testimonial.position} at {testimonial.company}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-primary to-primary-glow text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <h2 className="text-4xl lg:text-5xl font-bold mb-6">
                  Ready to Transform Your Business Operations?
                </h2>
                <p className="text-xl mb-8 text-white/90 max-w-3xl mx-auto">
                  Let's discuss your requirements and design a custom SaaS, CRM, or ERP solution 
                  that scales with your business growth and drives operational excellence.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-6 justify-center">
                  <Button 
                    size="lg" 
                    className="bg-white text-primary hover:bg-white/90 text-lg"
                    onClick={handleGetStarted}
                  >
                    <ArrowRight className="w-5 h-5 mr-2" />
                    Start Implementation
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-white border-white hover:bg-white/10 text-lg"
                    asChild
                  >
                    <Link to="/contact?service=saas-crm-erp">Schedule Consultation</Link>
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </div>
    </WebsiteLayout>
  );
};

export default SaaSCRMERPPage;