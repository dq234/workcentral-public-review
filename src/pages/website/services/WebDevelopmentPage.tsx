import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { 
  Code2, 
  Palette, 
  Smartphone, 
  Zap, 
  Shield, 
  Globe, 
  CheckCircle, 
  ArrowRight, 
  Clock, 
  Award,
  Star,
  Monitor,
  Database,
  Rocket,
  Users,
  TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import heroImage from "@/assets/web-development-hero.jpg";

const WebDevelopmentPage: React.FC = () => {
  const [showQuote, setShowQuote] = useState(false);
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
      icon: Code2,
      title: "Custom Web Applications",
      description: "Tailored web solutions built with modern frameworks and technologies.",
      features: ["React/Vue/Angular", "Node.js/Python Backend", "API Development", "Database Design"]
    },
    {
      icon: Palette,
      title: "UI/UX Design",
      description: "Beautiful, intuitive designs that engage users and drive conversions.",
      features: ["User Research", "Wireframing", "Prototyping", "Design Systems"]
    },
    {
      icon: Smartphone,
      title: "Responsive Development",
      description: "Mobile-first websites that work perfectly on all devices and screen sizes.",
      features: ["Mobile Optimization", "Cross-browser Testing", "Performance Tuning", "PWA Development"]
    },
    {
      icon: Zap,
      title: "Performance Optimization",
      description: "Lightning-fast websites optimized for speed and search engines.",
      features: ["Core Web Vitals", "SEO Optimization", "CDN Integration", "Caching Strategies"]
    },
    {
      icon: Shield,
      title: "Security & Maintenance",
      description: "Robust security measures and ongoing maintenance for peace of mind.",
      features: ["SSL Certificates", "Security Audits", "Regular Updates", "Backup Solutions"]
    },
    {
      icon: Database,
      title: "E-commerce Solutions",
      description: "Complete online stores with payment processing and inventory management.",
      features: ["Shopping Cart", "Payment Gateway", "Inventory System", "Order Management"]
    }
  ];

  const technologies = [
    { name: "React", category: "Frontend" },
    { name: "Vue.js", category: "Frontend" },
    { name: "Angular", category: "Frontend" },
    { name: "Node.js", category: "Backend" },
    { name: "Python", category: "Backend" },
    { name: "PHP", category: "Backend" },
    { name: "MongoDB", category: "Database" },
    { name: "PostgreSQL", category: "Database" },
    { name: "AWS", category: "Cloud" },
    { name: "Docker", category: "DevOps" }
  ];

  const portfolioProjects = [
    {
      title: "E-commerce Platform",
      description: "Full-featured online store with 50K+ monthly users",
      tech: ["React", "Node.js", "MongoDB"],
      results: "300% increase in sales"
    },
    {
      title: "SaaS Dashboard",
      description: "Analytics platform for enterprise clients",
      tech: ["Vue.js", "Python", "PostgreSQL"],
      results: "40% faster load times"
    },
    {
      title: "Healthcare Portal",
      description: "Patient management system for medical practices",
      tech: ["Angular", "Django", "MySQL"],
      results: "60% reduction in admin time"
    }
  ];

  const pricingPlans = [
    {
      name: "Starter Website",
      price: "$2,500",
      duration: "2-3 weeks",
      description: "Perfect for small businesses and startups",
      features: [
        "5-page responsive website",
        "Contact form integration",
        "Basic SEO optimization",
        "Mobile-friendly design",
        "3 months support",
        "Basic analytics setup"
      ],
      popular: false
    },
    {
      name: "Professional Web App",
      price: "$8,500",
      duration: "6-8 weeks",
      description: "Custom web application for growing businesses",
      features: [
        "Custom web application",
        "User authentication",
        "Database integration",
        "Admin panel",
        "API development",
        "Advanced SEO",
        "6 months support",
        "Performance optimization"
      ],
      popular: true
    },
    {
      name: "Enterprise Solution",
      price: "Custom",
      duration: "3-6 months",
      description: "Large-scale applications with advanced features",
      features: [
        "Complex web applications",
        "Multi-user systems",
        "Third-party integrations",
        "Advanced security",
        "Load balancing",
        "DevOps setup",
        "12 months support",
        "Ongoing maintenance"
      ],
      popular: false
    }
  ];

  const testimonials = [
    {
      name: "David Thompson",
      position: "CEO",
      company: "TechFlow Solutions",
      content: "Their web development team delivered exactly what we needed. Our new platform handles 10x more traffic than before.",
      rating: 5
    },
    {
      name: "Maria Garcia",
      position: "Marketing Director",
      company: "RetailHub",
      content: "The e-commerce solution they built increased our online sales by 300%. Exceptional work and ongoing support.",
      rating: 5
    },
    {
      name: "James Wilson",
      position: "Founder",
      company: "HealthTech Innovations",
      content: "Professional, reliable, and technically excellent. They transformed our complex requirements into a beautiful, functional web app.",
      rating: 5
    }
  ];

  return (
    <WebsiteLayout>
      <Helmet>
        <title>Custom Web Development Services | WorkCentral</title>
        <meta 
          name="description" 
          content="Professional custom web development services including responsive websites, web applications, e-commerce solutions, and performance optimization. Modern technologies, expert developers." 
        />
        <meta name="keywords" content="web development, custom websites, web applications, responsive design, e-commerce development, React development" />
        <link rel="canonical" href="https://workcentral.io/services/web-development" />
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
                  <Code2 className="w-5 h-5 mr-2" />
                  Custom Web Development
                </Badge>
                
                <h1 className="text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
                  Build Powerful
                  <span className="block text-accent">Web Solutions</span>
                </h1>
                
                <p className="text-xl lg:text-2xl text-white/90 mb-8 max-w-3xl leading-relaxed">
                  Transform your ideas into stunning, high-performance web applications. 
                  Our expert developers create custom solutions that drive business growth and user engagement.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-6">
                  <Button 
                    size="lg" 
                    className="bg-white text-primary hover:bg-white/90 text-lg py-4 px-8"
                    onClick={handleGetStarted}
                  >
                    <Rocket className="w-5 h-5 mr-2" />
                    Start Your Project
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-white border-white hover:bg-white/10 text-lg py-4 px-8"
                    asChild
                  >
                    <Link to="/contact?service=web-development">Get Free Quote</Link>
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
                <h2 className="text-4xl font-bold mb-6">Complete Web Development Solutions</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  From concept to deployment, we provide end-to-end web development services 
                  using the latest technologies and best practices.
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

        {/* Technologies Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  Technologies
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Modern Tech Stack</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  We use cutting-edge technologies and frameworks to build scalable, 
                  maintainable, and future-proof web solutions.
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {technologies.map((tech, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    viewport={{ once: true }}
                  >
                    <Card className="text-center p-4 hover:shadow-md transition-shadow">
                      <CardContent className="p-0">
                        <div className="font-semibold text-sm">{tech.name}</div>
                        <div className="text-xs text-muted-foreground mt-1">{tech.category}</div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Portfolio Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  Portfolio
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Recent Projects</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Discover how we've helped businesses transform their digital presence 
                  with custom web solutions that deliver real results.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {portfolioProjects.map((project, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <Card className="h-full">
                      <CardHeader>
                        <CardTitle className="text-xl">{project.title}</CardTitle>
                        <CardDescription>{project.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-semibold text-sm mb-2">Technologies:</h4>
                            <div className="flex flex-wrap gap-2">
                              {project.tech.map((tech, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {tech}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="border-t pt-4">
                            <div className="flex items-center text-primary font-semibold">
                              <TrendingUp className="w-4 h-4 mr-2" />
                              {project.results}
                            </div>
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

        {/* Pricing Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  Investment
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Web Development Packages</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Transparent pricing for web development projects. All packages include 
                  responsive design, SEO optimization, and ongoing support.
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
                          <Link to={`/contact?service=web-development&package=${plan.name.toLowerCase().replace(' ', '-')}`}>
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
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  Client Success
                </Badge>
                <h2 className="text-4xl font-bold mb-6">What Our Clients Say</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  See how our web development expertise has helped businesses 
                  achieve their digital transformation goals.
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
                  Ready to Build Your Web Solution?
                </h2>
                <p className="text-xl mb-8 text-white/90 max-w-3xl mx-auto">
                  Let's turn your vision into a powerful web application that drives results. 
                  Contact us today for a free consultation and project quote.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-6 justify-center">
                  <Button 
                    size="lg" 
                    className="bg-white text-primary hover:bg-white/90 text-lg"
                    onClick={handleGetStarted}
                  >
                    <ArrowRight className="w-5 h-5 mr-2" />
                    Start Your Project
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-white border-white hover:bg-white/10 text-lg"
                    asChild
                  >
                    <Link to="/contact?service=web-development">Get Free Quote</Link>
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

export default WebDevelopmentPage;