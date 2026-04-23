import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { 
  Target, 
  TrendingUp, 
  Lightbulb, 
  Users, 
  BarChart3, 
  CheckCircle, 
  ArrowRight, 
  Clock, 
  Award,
  Star,
  Building2,
  Briefcase,
  Zap,
  Globe,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import heroImage from "@/assets/business-clinic-hero.jpg";

const BusinessClinicPage: React.FC = () => {
  const [showAssessment, setShowAssessment] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();

  const handleGetStarted = () => {
    navigate('/contact?service=business-clinic');
  };

  const services = [
    {
      icon: Target,
      title: "Strategic Planning",
      description: "Develop comprehensive business strategies aligned with your vision and market opportunities.",
      features: ["Market Analysis", "Competitive Positioning", "Growth Roadmaps", "Risk Assessment"]
    },
    {
      icon: TrendingUp,
      title: "Performance Optimization",
      description: "Identify bottlenecks and implement solutions to maximize operational efficiency.",
      features: ["Process Improvement", "Cost Reduction", "Productivity Enhancement", "Quality Management"]
    },
    {
      icon: Lightbulb,
      title: "Innovation Consulting",
      description: "Drive innovation and digital transformation to stay ahead of the competition.",
      features: ["Digital Strategy", "Technology Integration", "Product Development", "Change Management"]
    },
    {
      icon: Users,
      title: "Leadership Development",
      description: "Build strong leadership capabilities to drive organizational success.",
      features: ["Executive Coaching", "Team Building", "Succession Planning", "Communication Skills"]
    },
    {
      icon: BarChart3,
      title: "Financial Advisory",
      description: "Optimize financial performance and create sustainable growth strategies.",
      features: ["Financial Planning", "Investment Strategy", "Cash Flow Management", "Financial Analysis"]
    },
    {
      icon: Shield,
      title: "Risk Management",
      description: "Identify, assess, and mitigate business risks to protect your organization.",
      features: ["Risk Assessment", "Compliance Management", "Crisis Planning", "Insurance Strategy"]
    }
  ];

  const clinicProcess = [
    {
      step: 1,
      title: "Business Assessment",
      description: "Comprehensive evaluation of your current business state, challenges, and opportunities.",
      duration: "1-2 weeks"
    },
    {
      step: 2,
      title: "Strategy Development", 
      description: "Create customized solutions and strategic roadmaps based on assessment findings.",
      duration: "2-3 weeks"
    },
    {
      step: 3,
      title: "Implementation Support",
      description: "Hands-on guidance and support during the implementation of recommended strategies.",
      duration: "Ongoing"
    },
    {
      step: 4,
      title: "Performance Monitoring",
      description: "Regular check-ins and performance tracking to ensure objectives are met.",
      duration: "Monthly"
    }
  ];

  const pricingPlans = [
    {
      name: "Diagnostic Session",
      price: "₦250,000",
      duration: "1-day intensive",
      description: "Perfect for immediate insights and quick wins",
      features: [
        "Business health assessment",
        "Key challenges identification",
        "Immediate recommendations",
        "Action plan outline",
        "Follow-up consultation"
      ],
      popular: false
    },
    {
      name: "Strategic Clinic",
      price: "₦1,500,000",
      duration: "4-week program",
      description: "Comprehensive business transformation program",
      features: [
        "Complete business analysis",
        "Strategic roadmap development",
        "Implementation planning",
        "Team workshops",
        "Performance metrics setup",
        "3-month follow-up support"
      ],
      popular: true
    },
    {
      name: "Executive Partnership",
      price: "Custom",
      duration: "Ongoing",
      description: "Long-term strategic partnership for continuous growth",
      features: [
        "Quarterly strategic reviews",
        "Ongoing advisory support",
        "Priority access to experts",
        "Custom training programs",
        "Crisis management support",
        "Unlimited consultations"
      ],
      popular: false
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      position: "CEO",
      company: "TechStart Solutions",
      content: "The Business Clinic helped us identify critical inefficiencies and develop a clear growth strategy. Our revenue increased by 150% in the first year.",
      rating: 5
    },
    {
      name: "Michael Chen",
      position: "Founder",
      company: "GreenTech Innovations",
      content: "Outstanding strategic guidance that transformed our business model. The team's expertise in digital transformation was invaluable.",
      rating: 5
    },
    {
      name: "Emily Rodriguez",
      position: "COO",
      company: "RetailMax Group",
      content: "Professional, insightful, and results-driven. The implementation support made all the difference in achieving our objectives.",
      rating: 5
    }
  ];

  return (
    <WebsiteLayout>
      <Helmet>
        <title>Business Clinic & Strategic Consulting | WorkCentral</title>
        <meta 
          name="description" 
          content="Transform your business with WorkCentral's expert business clinic services. Strategic planning, performance optimization, and growth acceleration for modern enterprises." 
        />
        <meta name="keywords" content="business clinic, strategic consulting, performance optimization, business transformation, management consulting" />
        <link rel="canonical" href="https://workcentral.io/consulting/business-clinic" />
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
                  <Building2 className="w-5 h-5 mr-2" />
                  Business Transformation Experts
                </Badge>
                
                <h1 className="text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
                  Business Clinic &
                  <span className="block text-accent">Strategic Consulting</span>
                </h1>
                
                <p className="text-xl lg:text-2xl text-white/90 mb-8 max-w-3xl leading-relaxed">
                  Diagnose, strategize, and optimize your business with our expert consultants. 
                  Transform challenges into growth opportunities with data-driven insights and proven methodologies.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-6">
                  <Button 
                    size="lg" 
                    className="bg-white text-primary hover:bg-white/90 text-lg py-4 px-8"
                    onClick={handleGetStarted}
                  >
                    <Zap className="w-5 h-5 mr-2" />
                    Start Your Transformation
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-white border-white hover:bg-white/10 text-lg py-4 px-8"
                    asChild
                  >
                    <Link to="/contact?service=business-clinic">Schedule Consultation</Link>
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
                  Our Expertise
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Comprehensive Business Solutions</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Our business clinic approach combines strategic thinking with practical implementation 
                  to deliver measurable results across all aspects of your organization.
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

        {/* Process Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-primary/10 text-primary">
                  Our Process
                </Badge>
                <h2 className="text-4xl font-bold mb-6">How Our Business Clinic Works</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  A systematic approach to business transformation that ensures sustainable results 
                  and long-term success for your organization.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {clinicProcess.map((process, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="text-center"
                  >
                    <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6">
                      {process.step}
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{process.title}</h3>
                    <p className="text-muted-foreground mb-3">{process.description}</p>
                    <div className="flex items-center justify-center text-sm text-primary">
                      <Clock className="w-4 h-4 mr-1" />
                      {process.duration}
                    </div>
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
                  Investment Options
                </Badge>
                <h2 className="text-4xl font-bold mb-6">Choose Your Business Clinic Program</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Flexible programs designed to meet your specific needs and budget. 
                  All programs include our satisfaction guarantee.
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
                          <Link to={`/contact?service=business-clinic&plan=${plan.name.toLowerCase().replace(' ', '-')}`}>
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
                <h2 className="text-4xl font-bold mb-6">What Our Clients Say</h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  See how our business clinic approach has transformed organizations 
                  across various industries and company sizes.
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
                  Ready to Transform Your Business?
                </h2>
                <p className="text-xl mb-8 text-white/90 max-w-3xl mx-auto">
                  Join hundreds of successful businesses that have accelerated their growth 
                  with our proven business clinic methodology. Start your transformation today.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-6 justify-center">
                  <Button 
                    size="lg" 
                    className="bg-white text-primary hover:bg-white/90 text-lg"
                    onClick={handleGetStarted}
                  >
                    <ArrowRight className="w-5 h-5 mr-2" />
                    Start Your Business Clinic
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-white border-white hover:bg-white/10 text-lg"
                    asChild
                  >
                    <Link to="/contact?service=business-clinic">Schedule Consultation</Link>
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

export default BusinessClinicPage;