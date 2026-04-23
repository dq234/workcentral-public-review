import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { 
  Shield, 
  Award, 
  FileCheck, 
  Globe, 
  CheckCircle, 
  ArrowRight, 
  Clock, 
  Users,
  Star,
  Building2,
  TrendingUp,
  Lock,
  Zap,
  Target,
  Book
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import heroImage from "@/assets/certification-hero.jpg";

const CertificationPage = () => {
  const [showAssessment, setShowAssessment] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();

  const handleGetStarted = () => {
    navigate('/contact?service=certification');
  };

  const certificationServices = [
    {
      title: "ISO Certification",
      description: "Achieve international quality management standards (ISO 9001, 14001, 45001)",
      features: ["Gap analysis", "Documentation support", "Implementation guidance", "Audit preparation"],
      icon: <Shield className="h-6 w-6" />
    },
    {
      title: "Business Formation",
      description: "Complete business registration and legal compliance setup",
      features: ["Company registration", "Tax registration", "Permits & licenses", "Legal compliance"],
      icon: <Building2 className="h-6 w-6" />
    },
    {
      title: "Security Certifications",
      description: "Information security and data protection certifications",
      features: ["ISO 27001", "SOC 2 compliance", "GDPR compliance", "Cybersecurity audits"],
      icon: <Lock className="h-6 w-6" />
    },
    {
      title: "Industry Standards",
      description: "Sector-specific certifications and compliance requirements",
      features: ["Financial services", "Healthcare standards", "Manufacturing", "Technology"],
      icon: <Award className="h-6 w-6" />
    }
  ];

  const certificationProcess = [
    {
      step: "1",
      title: "Compliance Assessment",
      description: "Evaluate current state and identify certification requirements"
    },
    {
      step: "2", 
      title: "Gap Analysis",
      description: "Identify gaps and create comprehensive implementation plan"
    },
    {
      step: "3",
      title: "Implementation Support", 
      description: "Guide implementation with documentation and training"
    },
    {
      step: "4",
      title: "Certification Audit",
      description: "Support through external audit and certification process"
    }
  ];

  const successMetrics = [
    { value: "200+", label: "Certifications Achieved" },
    { value: "98%", label: "Success Rate" },
    { value: "60%", label: "Time Reduction" },
    { value: "100%", label: "Compliance Rate" }
  ];

  const certificationTypes = [
    {
      category: "Quality Management",
      certifications: [
        { name: "ISO 9001", description: "Quality Management Systems", duration: "3-6 months" },
        { name: "ISO 14001", description: "Environmental Management", duration: "4-8 months" },
        { name: "ISO 45001", description: "Occupational Health & Safety", duration: "4-8 months" }
      ]
    },
    {
      category: "Information Security",
      certifications: [
        { name: "ISO 27001", description: "Information Security Management", duration: "6-12 months" },
        { name: "SOC 2", description: "Service Organization Control", duration: "4-8 months" },
        { name: "PCI DSS", description: "Payment Card Industry", duration: "3-6 months" }
      ]
    },
    {
      category: "Business Formation",
      certifications: [
        { name: "CAC Registration", description: "Corporate Affairs Commission", duration: "2-4 weeks" },
        { name: "Tax Registration", description: "FIRS & State Tax", duration: "1-2 weeks" },
        { name: "Industry Permits", description: "Sector-specific licenses", duration: "4-12 weeks" }
      ]
    }
  ];

  const pricingTiers = [
    {
      name: "Compliance Audit",
      price: "₦300,000",
      period: "/assessment",
      description: "Comprehensive compliance assessment and gap analysis",
      features: [
        "Current state assessment",
        "Gap analysis report",
        "Compliance roadmap",
        "Risk assessment",
        "Implementation timeline"
      ],
      isPopular: false
    },
    {
      name: "Certification Support",
      price: "₦1,500,000",
      period: "/certification",
      description: "Complete certification guidance and implementation support",
      features: [
        "End-to-end certification support",
        "Documentation development",
        "Staff training",
        "Audit preparation",
        "Certification facilitation",
        "12 months support",
        "Priority assistance"
      ],
      isPopular: true
    },
    {
      name: "Enterprise Package",
      price: "Custom",
      period: "pricing",
      description: "Multi-certification program for large organizations",
      features: [
        "Multiple certifications",
        "Dedicated certification manager",
        "Custom implementation plan",
        "Executive training",
        "Ongoing compliance monitoring",
        "24/7 support",
        "Annual compliance review"
      ],
      isPopular: false
    }
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Business Certification & Compliance Services",
    "provider": {
      "@type": "Organization",
      "name": "WorkCentral"
    },
    "description": "Professional certification and regulatory compliance advisory services including ISO certification, business formation, and industry-specific compliance",
    "areaServed": "Nigeria",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Certification Services",
      "itemListElement": certificationServices.map(service => ({
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": service.title,
          "description": service.description
        }
      }))
    }
  };

  return (
    <WebsiteLayout>
      <Helmet>
        <title>Business Certification & Compliance Advisory | WorkCentral Nigeria</title>
        <meta name="description" content="Expert certification and compliance services in Nigeria. ISO certification, business formation, security compliance, and regulatory advisory services." />
        <meta name="keywords" content="ISO certification Nigeria, business formation Lagos, compliance advisory, security certification, business registration Nigeria" />
        <link rel="canonical" href="https://workcentral.io/consulting/certification" />
        <meta property="og:title" content="Business Certification & Compliance Advisory - WorkCentral" />
        <meta property="og:description" content="Professional certification and compliance services to help your business meet industry standards and regulatory requirements." />
        <meta property="og:url" content="https://workcentral.io/consulting/certification" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <div className="min-h-screen">
        {/* Hero Section */}
        <motion.section 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="relative min-h-screen flex items-center pt-16 bg-gradient-to-b from-gray-900 via-gray-900 to-primary/10"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70" />
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ backgroundImage: `url(${heroImage})` }}
          />
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="text-left"
              >
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                >
                  <Badge variant="secondary" className="mb-6 bg-white/20 text-white backdrop-blur-sm border-white/20">
                    <Shield className="mr-2 h-4 w-4" />
                    Certification & Compliance Excellence
                  </Badge>
                </motion.div>
                
                <motion.h1 
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.6 }}
                  className="text-4xl sm:text-6xl font-bold text-white mb-6 leading-tight"
                >
                  Achieve Certification
                  <span className="block text-secondary mt-3">Excellence & Compliance</span>
                </motion.h1>
                
                <motion.p 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                  className="text-xl text-gray-300 mb-8"
                >
                  Navigate complex regulatory requirements with confidence. From ISO certifications to business formation, 
                  we help you achieve and maintain compliance with industry standards.
                </motion.p>

                {/* Trust Indicators */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.0, duration: 0.6 }}
                  className="flex flex-wrap gap-4 mb-8"
                >
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2">
                    <span className="text-white font-semibold flex items-center gap-2">
                      <Star className="h-4 w-4 text-yellow-400" />
                      98% Success Rate
                    </span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2">
                    <span className="text-white font-semibold flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      200+ Certifications
                    </span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2">
                    <span className="text-white font-semibold flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Certified Experts
                    </span>
                  </div>
                </motion.div>

                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.2, duration: 0.6 }}
                  className="flex flex-col sm:flex-row gap-4"
                >
                  <Button
                    size="lg"
                    className="bg-primary hover:bg-primary/90 text-lg hover-scale"
                    onClick={handleGetStarted}
                  >
                    {user ? "Start Certification" : "Free Compliance Assessment"}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="text-white border-white hover:bg-white/10 text-lg hover-scale" 
                    asChild
                  >
                    <Link to="/contact?service=certification">
                      <Book className="mr-2 h-5 w-5" />
                      Expert Consultation
                    </Link>
                  </Button>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="lg:block hidden"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-lg blur-3xl" />
                  <img 
                    src={heroImage}
                    alt="Business Certification Process" 
                    className="relative rounded-lg shadow-2xl"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* Success Metrics */}
        <section className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {successMetrics.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 30, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                  className="p-6"
                >
                  <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Core Services */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <Badge variant="outline" className="mb-4">
                Comprehensive Compliance
              </Badge>
              <h2 className="text-4xl font-bold mb-6">Our Certification Services</h2>
              <p className="text-muted-foreground text-xl max-w-3xl mx-auto">
                From international standards to local compliance, we provide end-to-end certification and regulatory advisory services
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {certificationServices.map((service, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 30, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover-scale h-full">
                    <CardHeader className="pb-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                        <div className="text-white">
                          {service.icon}
                        </div>
                      </div>
                      <CardTitle className="text-xl">{service.title}</CardTitle>
                      <CardDescription className="text-base">
                        {service.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="text-sm space-y-3 text-left">
                        {service.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center">
                            <CheckCircle className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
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
        </section>

        {/* Certification Types */}
        <section className="py-20 bg-gradient-to-r from-primary/5 to-secondary/5">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-6">Available Certifications</h2>
              <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
                Comprehensive range of international and local certifications to meet your industry requirements
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {certificationTypes.map((category, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 30, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <Card className="h-full">
                    <CardHeader>
                      <CardTitle className="text-xl text-center">{category.category}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {category.certifications.map((cert, idx) => (
                          <div key={idx} className="border rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-semibold">{cert.name}</h4>
                              <Badge variant="outline" className="text-xs">{cert.duration}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{cert.description}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Process Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-6">Our Certification Process</h2>
              <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
                Proven methodology to achieve certification with minimal disruption to your operations
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {certificationProcess.map((process, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 30, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                    {process.step}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{process.title}</h3>
                  <p className="text-muted-foreground">{process.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-6">Certification Packages</h2>
              <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
                Flexible engagement models designed to support your certification journey from assessment to achievement
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {pricingTiers.map((tier, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 30, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <Card className={`relative h-full ${tier.isPopular ? 'border-primary shadow-xl scale-105' : 'border-gray-200'}`}>
                    {tier.isPopular && (
                      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-primary text-white px-4 py-1">Most Popular</Badge>
                      </div>
                    )}
                    <CardHeader className="text-center">
                      <CardTitle className="text-2xl">{tier.name}</CardTitle>
                      <div className="text-3xl font-bold text-primary">
                        {tier.price}<span className="text-base text-muted-foreground">{tier.period}</span>
                      </div>
                      <CardDescription className="text-base">{tier.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3 mb-6">
                        {tier.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Button 
                        className={`w-full ${tier.isPopular ? 'bg-primary hover:bg-primary/90' : ''}`}
                        variant={tier.isPopular ? 'default' : 'outline'}
                        asChild
                      >
                        <Link to={`/contact?service=certification&package=${tier.name.toLowerCase().replace(' ', '-')}`}>
                          Get Started
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-primary to-secondary text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-4xl font-bold mb-6">Ready to Achieve Certification Excellence?</h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Join 200+ Nigerian businesses that have achieved international certification standards with our expert guidance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-white/90 text-lg"
                onClick={handleGetStarted}
              >
                {user ? "Start Certification Process" : "Free Compliance Assessment"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-white border-white hover:bg-white/10 text-lg"
                asChild
              >
                <Link to="/contact?service=certification">Expert Consultation</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </WebsiteLayout>
  );
};

export default CertificationPage;