import React from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  Home, 
  TrendingUp, 
  Wallet, 
  Award, 
  CheckCircle, 
  ArrowRight,
  Users,
  Clock,
  Gift,
  Sparkles,
  Building2
} from "lucide-react";

const RealEstateAgentPage: React.FC = () => {
  const benefits = [
    {
      icon: Wallet,
      title: "Generous Commissions",
      description: "Earn up to 15% commission on every client you refer who signs up for our services."
    },
    {
      icon: Clock,
      title: "Quick Payouts",
      description: "Receive your commissions within 7 business days of successful client onboarding."
    },
    {
      icon: Gift,
      title: "Recurring Rewards",
      description: "Earn ongoing commissions when your referred clients renew their subscriptions."
    },
    {
      icon: Award,
      title: "Exclusive Perks",
      description: "Access marketing materials, priority support, and VIP agent events."
    }
  ];

  const commissionTiers = [
    {
      tier: "Associate Agent",
      referrals: "1-5 referrals/month",
      commission: "8%",
      features: ["Basic commission rate", "Monthly reports", "Marketing materials"]
    },
    {
      tier: "Senior Agent",
      referrals: "6-15 referrals/month",
      commission: "12%",
      features: ["Enhanced commission rate", "Priority support", "Co-branded materials", "Quarterly bonuses"],
      popular: true
    },
    {
      tier: "Elite Agent",
      referrals: "16+ referrals/month",
      commission: "15%",
      features: ["Maximum commission rate", "Dedicated account manager", "VIP events access", "Annual incentive trips"]
    }
  ];

  const howItWorks = [
    {
      step: "01",
      title: "Register as Agent",
      description: "Complete our simple online registration and get your unique referral code."
    },
    {
      step: "02",
      title: "Refer Clients",
      description: "Introduce WorkCentral services to your clients seeking workspace solutions."
    },
    {
      step: "03",
      title: "Client Signs Up",
      description: "Your referred client books a service using your referral code or link."
    },
    {
      step: "04",
      title: "Earn Commission",
      description: "Receive your commission payout within 7 business days of confirmation."
    }
  ];

  const eligibleServices = [
    { name: "Virtual Office", commission: "₦5,000 - ₦15,000" },
    { name: "Coworking Membership", commission: "₦15,000 - ₦40,000" },
    { name: "Private Office Lease", commission: "₦50,000 - ₦200,000" },
    { name: "Meeting Room Credits", commission: "10% of package value" },
    { name: "Business Setup Services", commission: "8% of service fee" }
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
        <title>Real Estate Agent Program | WorkCentral Nigeria</title>
        <meta 
          name="description" 
          content="Join WorkCentral's Real Estate Agent Program. Earn generous commissions by referring clients to our workspace solutions." 
        />
      </Helmet>
      
      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative py-24 bg-gradient-to-br from-foreground via-foreground/95 to-foreground overflow-hidden">
          <div className="absolute inset-0">
            <motion.div 
              className="absolute top-20 left-20 w-72 h-72 bg-secondary/20 rounded-full blur-3xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 8, repeat: Infinity }}
            />
            <motion.div 
              className="absolute bottom-20 right-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl"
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
              <span className="inline-flex items-center gap-2 bg-secondary/20 backdrop-blur-sm border border-secondary/30 rounded-full px-4 py-2 text-sm font-medium text-background mb-6">
                <Home className="h-4 w-4 text-secondary" />
                Real Estate Agent Program
              </span>
              
              <h1 className="text-4xl md:text-6xl font-bold mb-6 text-background leading-tight">
                Expand Your Earnings with{' '}
                <span className="bg-gradient-to-r from-secondary to-primary bg-clip-text text-transparent">
                  Workspace Referrals
                </span>
              </h1>
              
              <p className="text-xl text-background/80 mb-10 max-w-3xl mx-auto">
                Already in real estate? Add workspace solutions to your portfolio and earn 
                generous commissions on every successful referral.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button 
                  size="lg" 
                  className="bg-secondary text-secondary-foreground hover:bg-secondary/90 text-lg px-8 py-6 font-semibold group"
                  asChild
                >
                  <Link to="/contact?type=agent-program" className="flex items-center">
                    Become an Agent
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="border-background/30 text-background hover:bg-background/10 text-lg px-8 py-6"
                  onClick={() => window.open('https://wa.me/2349162157000?text=Hi%2C%20I%27m%20interested%20in%20joining%20the%20Real%20Estate%20Agent%20Program.', '_blank')}
                >
                  Learn More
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
              <span className="inline-block bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
                Agent Benefits
              </span>
              <h2 className="text-4xl font-bold mb-6">
                Why Join Our Agent Network?
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Join 100+ real estate professionals already earning with WorkCentral.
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
                  className="group bg-card rounded-2xl p-8 border border-border/50 hover:border-secondary/30 hover:shadow-xl transition-all duration-300"
                >
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-secondary/10 to-primary/10 flex items-center justify-center mb-6 group-hover:from-secondary/20 group-hover:to-primary/20 transition-colors">
                    <benefit.icon className="h-7 w-7 text-secondary" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 group-hover:text-secondary transition-colors">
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

        {/* How It Works */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block bg-secondary/10 text-secondary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
                Simple Process
              </span>
              <h2 className="text-4xl font-bold mb-6">
                How It Works
              </h2>
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {howItWorks.map((step, index) => (
                <motion.div 
                  key={index}
                  variants={itemVariants}
                  className="relative text-center"
                >
                  {index < howItWorks.length - 1 && (
                    <div className="hidden lg:block absolute top-12 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-border via-secondary/30 to-border" />
                  )}
                  
                  <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-secondary to-secondary/70 text-3xl font-bold text-secondary-foreground mb-6 shadow-lg">
                    {step.step}
                  </div>
                  
                  <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Commission Tiers */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-block bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
                Commission Structure
              </span>
              <h2 className="text-4xl font-bold mb-6">
                Earn More as You Grow
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Our tiered commission structure rewards your success with higher earnings.
              </p>
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {commissionTiers.map((tier, index) => (
                <motion.div 
                  key={index}
                  variants={itemVariants}
                  className={`relative bg-card rounded-3xl p-8 border ${tier.popular ? 'border-secondary shadow-xl shadow-secondary/10' : 'border-border/50'}`}
                >
                  {tier.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-secondary text-secondary-foreground text-xs px-4 py-1 rounded-full font-semibold flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Recommended
                    </div>
                  )}
                  
                  <h3 className="text-xl font-bold mb-2">{tier.tier}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{tier.referrals}</p>
                  
                  <div className="text-5xl font-bold text-secondary mb-6">{tier.commission}</div>
                  
                  <ul className="space-y-3 mb-8">
                    {tier.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-sm">
                        <CheckCircle className="h-5 w-5 text-secondary flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button 
                    className={`w-full ${tier.popular ? 'bg-secondary text-secondary-foreground hover:bg-secondary/90' : ''}`}
                    variant={tier.popular ? "default" : "outline"}
                    asChild
                  >
                    <Link to="/contact?type=agent-program">
                      Get Started
                    </Link>
                  </Button>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Eligible Services */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <motion.div 
                className="text-center mb-12"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl font-bold mb-4">Eligible Services & Commissions</h2>
                <p className="text-muted-foreground">
                  Earn commissions on these WorkCentral services
                </p>
              </motion.div>

              <motion.div 
                className="bg-card rounded-2xl border border-border/50 overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                {eligibleServices.map((service, index) => (
                  <div 
                    key={index} 
                    className={`flex items-center justify-between p-6 ${index !== eligibleServices.length - 1 ? 'border-b border-border/50' : ''}`}
                  >
                    <div className="flex items-center gap-4">
                      <Building2 className="h-5 w-5 text-secondary" />
                      <span className="font-medium">{service.name}</span>
                    </div>
                    <span className="text-secondary font-semibold">{service.commission}</span>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-secondary via-secondary/95 to-secondary/90">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Users className="h-16 w-16 text-secondary-foreground/80 mx-auto mb-6" />
              <h2 className="text-4xl font-bold mb-6 text-secondary-foreground">
                Start Earning Today
              </h2>
              <p className="text-xl text-secondary-foreground/80 mb-10 max-w-2xl mx-auto">
                Join our network of successful real estate agents earning extra income 
                through workspace referrals.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button 
                  size="lg" 
                  className="bg-foreground text-background hover:bg-foreground/90 text-lg px-10 py-6 font-semibold"
                  asChild
                >
                  <Link to="/contact?type=agent-program">
                    Apply Now
                  </Link>
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="border-secondary-foreground/30 text-secondary-foreground hover:bg-secondary-foreground/10 text-lg px-10 py-6"
                  onClick={() => window.open('https://wa.me/2349162157000?text=Hi%2C%20I%27m%20a%20real%20estate%20agent%20interested%20in%20your%20referral%20program.', '_blank')}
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

export default RealEstateAgentPage;
