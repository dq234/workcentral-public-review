import React from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  Building2, 
  TrendingUp, 
  Shield, 
  Handshake, 
  CheckCircle, 
  ArrowRight,
  DollarSign,
  Users,
  Clock,
  Sparkles
} from "lucide-react";

const PropertyPartnersPage: React.FC = () => {
  const benefits = [
    {
      icon: DollarSign,
      title: "Guaranteed Revenue",
      description: "Consistent monthly income from reliable corporate tenants with long-term commitments."
    },
    {
      icon: Shield,
      title: "Risk-Free Management",
      description: "We handle tenant screening, maintenance, and all operational complexities."
    },
    {
      icon: Users,
      title: "Premium Tenants",
      description: "Access our network of vetted businesses and professionals seeking quality workspace."
    },
    {
      icon: TrendingUp,
      title: "Property Appreciation",
      description: "Professional management and upgrades that enhance your property's long-term value."
    }
  ];

  const partnershipModels = [
    {
      title: "Revenue Share",
      description: "Earn a percentage of all rental income generated from your property.",
      features: [
        "Monthly guaranteed minimum payment",
        "Percentage of gross revenue",
        "Quarterly performance bonuses",
        "Zero management costs"
      ],
      popular: false
    },
    {
      title: "Master Lease",
      description: "Fixed monthly payments with complete property management by WorkCentral.",
      features: [
        "Fixed monthly guaranteed rent",
        "Multi-year lease agreements",
        "Property maintenance included",
        "Full operational handling"
      ],
      popular: true
    },
    {
      title: "Joint Venture",
      description: "Co-invest in transforming your property into a premium workspace.",
      features: [
        "Shared investment model",
        "Higher long-term returns",
        "Equity participation",
        "Brand co-ownership option"
      ],
      popular: false
    }
  ];

  const requirements = [
    "Commercial or mixed-use property in prime business locations",
    "Minimum 200 sqm of usable office space",
    "Legal ownership or authorized property management rights",
    "Willingness to commit to minimum 2-year partnership",
    "Property must meet basic safety and accessibility standards"
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
    }
  };

  return (
    <>
      <Helmet>
        <title>Property Partnership Program | WorkCentral Nigeria</title>
        <meta 
          name="description" 
          content="Partner with WorkCentral to transform your property into a premium workspace. Guaranteed revenue, professional management, zero hassle." 
        />
      </Helmet>
      
      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative py-24 bg-gradient-to-br from-foreground via-foreground/95 to-foreground overflow-hidden">
          <div className="absolute inset-0">
            <motion.div 
              className="absolute top-20 right-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 8, repeat: Infinity }}
            />
            <motion.div 
              className="absolute bottom-20 left-20 w-72 h-72 bg-secondary/20 rounded-full blur-3xl"
              animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.3, 0.5] }}
              transition={{ duration: 8, repeat: Infinity }}
            />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <motion.div 
              className="max-w-4xl mx-auto text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 bg-primary/20 backdrop-blur-sm border border-primary/30 rounded-full px-4 py-2 text-sm font-medium text-background mb-6">
                <Building2 className="h-4 w-4 text-primary" />
                Property Partnership Program
              </span>
              
              <h1 className="text-4xl md:text-6xl font-bold mb-6 text-background leading-tight">
                Turn Your Property Into a{' '}
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Revenue Machine
                </span>
              </h1>
              
              <p className="text-xl text-background/80 mb-10 max-w-3xl mx-auto">
                Partner with Nigeria's leading workspace provider. We transform your property 
                into premium office spaces while you enjoy guaranteed income and zero management hassle.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button 
                  size="lg" 
                  className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 py-6 font-semibold group"
                  asChild
                >
                  <Link to="/contact?type=property-partnership" className="flex items-center">
                    Apply Now
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="border-background/30 text-background hover:bg-background/10 text-lg px-8 py-6"
                  onClick={() => window.open('https://wa.me/2349162157000?text=Hi%2C%20I%27m%20interested%20in%20the%20Property%20Partnership%20Program.', '_blank')}
                >
                  Talk to an Expert
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block bg-secondary/10 text-secondary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
                Why Partner With Us
              </span>
              <h2 className="text-4xl font-bold mb-6">
                Your Property, Our Expertise
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                We bring the tenants, operations, and brand — you provide the space and collect the returns.
              </p>
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {benefits.map((benefit, index) => (
                <motion.div 
                  key={index}
                  variants={itemVariants}
                  className="group bg-card rounded-2xl p-8 border border-border/50 hover:border-primary/30 hover:shadow-xl transition-all duration-300"
                >
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center mb-6 group-hover:from-primary/20 group-hover:to-secondary/20 transition-colors">
                    <benefit.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                    {benefit.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {benefit.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Partnership Models */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
                Flexible Options
              </span>
              <h2 className="text-4xl font-bold mb-6">
                Partnership Models
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Choose the partnership structure that works best for your goals and property.
              </p>
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {partnershipModels.map((model, index) => (
                <motion.div 
                  key={index}
                  variants={itemVariants}
                  className={`relative bg-card rounded-3xl p-8 border ${model.popular ? 'border-primary shadow-xl shadow-primary/10' : 'border-border/50'} hover:shadow-xl transition-all duration-300`}
                >
                  {model.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs px-4 py-1 rounded-full font-semibold flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Most Popular
                    </div>
                  )}
                  
                  <h3 className="text-2xl font-bold mb-3">{model.title}</h3>
                  <p className="text-muted-foreground mb-6">{model.description}</p>
                  
                  <ul className="space-y-3 mb-8">
                    {model.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-sm">
                        <CheckCircle className="h-5 w-5 text-secondary flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button 
                    className={`w-full ${model.popular ? 'bg-primary text-primary-foreground' : ''}`}
                    variant={model.popular ? "default" : "outline"}
                    asChild
                  >
                    <Link to="/contact?type=property-partnership">
                      Get Started
                    </Link>
                  </Button>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Requirements Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <motion.div 
                className="text-center mb-12"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl font-bold mb-4">Property Requirements</h2>
                <p className="text-muted-foreground">
                  We partner with properties that meet these basic criteria
                </p>
              </motion.div>

              <motion.div 
                className="bg-card rounded-2xl p-8 border border-border/50"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <ul className="space-y-4">
                  {requirements.map((requirement, index) => (
                    <li key={index} className="flex items-start gap-4">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-lg">{requirement}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-primary via-primary/95 to-primary/90">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Handshake className="h-16 w-16 text-primary-foreground/80 mx-auto mb-6" />
              <h2 className="text-4xl font-bold mb-6 text-primary-foreground">
                Ready to Partner With Us?
              </h2>
              <p className="text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
                Join our growing network of property partners and start earning guaranteed 
                income from your commercial property today.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button 
                  size="lg" 
                  className="bg-foreground text-background hover:bg-foreground/90 text-lg px-10 py-6 font-semibold"
                  asChild
                >
                  <Link to="/contact?type=property-partnership">
                    Submit Your Property
                  </Link>
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-lg px-10 py-6"
                  onClick={() => window.open('https://wa.me/2349162157000?text=Hi%2C%20I%20have%20a%20property%20I%27d%20like%20to%20discuss%20for%20partnership.', '_blank')}
                >
                  WhatsApp Us
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
};

export default PropertyPartnersPage;
