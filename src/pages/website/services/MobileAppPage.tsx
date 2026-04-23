import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { 
  Smartphone, 
  Tablet, 
  Zap, 
  Cloud, 
  Shield, 
  Users, 
  CheckCircle, 
  ArrowRight, 
  Clock, 
  Award,
  Star,
  Download,
  Bell,
  Camera,
  MapPin,
  Wifi
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import heroImage from "@/assets/mobile-app-hero.jpg";

const MobileAppPage: React.FC = () => {
  const [showDemo, setShowDemo] = useState(false);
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
      icon: Smartphone,
      title: "Native iOS Development",
      description: "High-performance iOS apps built with Swift and latest iOS frameworks.",
      features: ["Swift Development", "iOS UI Kit", "Core Data", "Push Notifications"]
    },
    {
      icon: Tablet,
      title: "Android Development",
      description: "Feature-rich Android apps using Kotlin and modern Android architecture.",
      features: ["Kotlin Development", "Material Design", "Room Database", "Firebase Integration"]
    },
    {
      icon: Zap,
      title: "Cross-Platform Apps",
      description: "Efficient development with React Native and Flutter for multiple platforms.",
      features: ["React Native", "Flutter", "Code Sharing", "Native Performance"]
    },
    {
      icon: Cloud,
      title: "Backend Integration",
      description: "Seamless API integration and cloud services for your mobile app.",
      features: ["REST APIs", "GraphQL", "Cloud Storage", "Real-time Sync"]
    },
    {
      icon: Shield,
      title: "App Security",
      description: "Enterprise-grade security measures to protect user data and privacy.",
      features: ["Data Encryption", "Secure Authentication", "OWASP Compliance", "Privacy Controls"]
    },
    {
      icon: Users,
      title: "User Experience",
      description: "Intuitive designs that create engaging and delightful user experiences.",
      features: ["UI/UX Design", "User Testing", "Accessibility", "Performance Optimization"]
    }
  ];

  const appTypes = [
    {
      title: "Business Apps",
      description: "Internal tools, productivity apps, and enterprise solutions",
      examples: ["CRM Apps", "Inventory Management", "Field Service", "Employee Portals"]
    },
    {
      title: "E-commerce Apps",
      description: "Online shopping experiences with payment integration",
      examples: ["Shopping Apps", "Marketplace", "Payment Processing", "Order Tracking"]
    },
    {
      title: "Social & Communication",
      description: "Connect users through messaging, social features, and community",
      examples: ["Messaging Apps", "Social Networks", "Forums", "Video Chat"]
    },
    {
      title: "On-Demand Services",
      description: "Service booking, delivery, and marketplace applications",
      examples: ["Food Delivery", "Ride Sharing", "Home Services", "Healthcare"]
    }
  ];

  const features = [
    {
      icon: Bell,
      title: "Push Notifications",
      description: "Keep users engaged with timely, relevant notifications"
    },
    {
      icon: Camera,
      title: "Camera Integration",
      description: "Photo capture, video recording, and image processing"
    },
    {
      icon: MapPin,
      title: "Location Services",
      description: "GPS tracking, maps integration, and location-based features"
    },
    {
      icon: Wifi,
      title: "Offline Functionality",
      description: "Work without internet connection and sync when online"
    }
  ];

  const pricingPlans = [
    {
      name: "MVP App",
      price: "$15,000",
      duration: "8-12 weeks",
      description: "Perfect for startups and proof of concept",
      features: [
        "Single platform (iOS or Android)",
        "5-7 core features",
        "Basic UI/UX design",
        "API integration",
        "App store submission",
        "3 months support"
      ],
      popular: false
    },
    {
      name: "Professional App",
      price: "$35,000",
      duration: "16-20 weeks",
      description: "Full-featured app for growing businesses",
      features: [
        "Cross-platform (iOS & Android)",
        "Advanced features & integrations",
        "Custom UI/UX design",
        "Push notifications",
        "Analytics integration",
        "Backend development",
        "6 months support",
        "App store optimization"
      ],
      popular: true
    },
    {
      name: "Enterprise Solution",
      price: "Custom",
      duration: "6+ months",
      description: "Complex applications with advanced requirements",
      features: [
        "Multi-platform development",
        "Enterprise integrations",
        "Advanced security features",
        "Custom backend systems",
        "Third-party integrations",
        "DevOps & deployment",
        "12 months support",
        "Ongoing maintenance"
      ],
      popular: false
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      position: "CEO",
      company: "FoodHub Delivery",
      content: "Our food delivery app has processed over 100K orders. The team delivered a robust, scalable solution that handles high traffic seamlessly.",
      rating: 5
    },
    {
      name: "Michael Chen",
      position: "CTO",
      company: "HealthTrack Pro",
      content: "The healthcare app they built meets all HIPAA requirements and provides an excellent user experience. Outstanding technical expertise.",
      rating: 5
    },
    {
      name: "Emily Rodriguez",
      position: "Founder",
      company: "StyleMatch",
      content: "From concept to app store, they guided us through the entire process. Our fashion app now has 50K+ active users.",
      rating: 5
    }
  ];

  return (
    <WebsiteLayout>
      <Helmet>
        <title>Mobile App Development Services | WorkCentral</title>
        <meta 
          name="description" 
          content="Professional mobile app development for iOS and Android. Custom native and cross-platform apps with modern features, security, and seamless user experience." 
        />
        <meta name="keywords" content="mobile app development, iOS apps, Android apps, React Native, Flutter, mobile applications, app design" />
        <link rel="canonical" href="https://workcentral.io/services/mobile-app" />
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
                  <Smartphone className="w-5 h-5 mr-2" />
                  Mobile App Development
                </Badge>
                
                <h1 className="text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
                  Build Amazing
                  <span className="block text-accent">Mobile Apps</span>
                </h1>
                
                <p className="text-xl lg:text-2xl text-white/90 mb-8 max-w-3xl leading-relaxed">
                  Transform your business with custom mobile applications that engage users, 
                  drive growth, and deliver exceptional experiences on iOS and Android platforms.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-6">
                  <Button 
                    size="lg" 
                    className="bg-white text-primary hover:bg-white/90 text-lg py-4 px-8"
                    onClick={handleGetStarted}
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Start App Development
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-white border-white hover:bg-white/10 text-lg py-4 px-8"
                    asChild
                  >
                    <Link to="/contact?service=mobile-app">Get App Quote</Link>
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
                <h2 className="text-4xl font-bold mb-6">Complete Mobile App Solutions</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  From native iOS and Android apps to cross-platform solutions, 
                  we deliver mobile applications that users love and businesses rely on.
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

        {/* App Types Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  App Categories
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Types of Apps We Build</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Whether you need a business app, e-commerce solution, or social platform, 
                  we have the expertise to bring your vision to life.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {appTypes.map((type, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <Card className="h-full">
                      <CardHeader>
                        <CardTitle className="text-xl">{type.title}</CardTitle>
                        <CardDescription>{type.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {type.examples.map((example, idx) => (
                            <div key={idx} className="flex items-center text-sm">
                              <CheckCircle className="w-4 h-4 text-primary mr-2 flex-shrink-0" />
                              {example}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  App Features
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Modern Mobile Features</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Leverage the latest mobile technologies and device capabilities 
                  to create engaging and powerful user experiences.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="text-center"
                  >
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <feature.icon className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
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
                <h2 className="text-4xl font-bold mb-6">Mobile App Development Packages</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Transparent pricing for mobile app projects. All packages include 
                  design, development, testing, and app store submission.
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
                          <Link to={`/contact?service=mobile-app&package=${plan.name.toLowerCase().replace(' ', '-')}`}>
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
                  Success Stories
                </Badge>
                <h2 className="text-4xl font-bold mb-6">App Success Stories</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  See how our mobile apps have helped businesses reach new customers, 
                  increase engagement, and drive revenue growth.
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
                  Ready to Launch Your Mobile App?
                </h2>
                <p className="text-xl mb-8 text-white/90 max-w-3xl mx-auto">
                  Join thousands of successful businesses with custom mobile apps. 
                  Let's discuss your app idea and bring it to life on iOS and Android.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-6 justify-center">
                  <Button 
                    size="lg" 
                    className="bg-white text-primary hover:bg-white/90 text-lg"
                    onClick={handleGetStarted}
                  >
                    <ArrowRight className="w-5 h-5 mr-2" />
                    Start App Development
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-white border-white hover:bg-white/10 text-lg"
                    asChild
                  >
                    <Link to="/contact?service=mobile-app">Get App Quote</Link>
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

export default MobileAppPage;