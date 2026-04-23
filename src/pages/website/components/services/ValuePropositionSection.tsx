
import React from 'react';
import { motion } from 'framer-motion';
import { Zap, TrendingUp, Shield, Users, Clock, Globe } from 'lucide-react';

const ValuePropositionSection: React.FC = () => {
  const values = [
    {
      icon: Zap,
      title: "Instant Setup",
      description: "Go from signup to operational in hours. No lengthy paperwork, no waiting periods.",
      highlight: "Same Day",
      highlightLabel: "Activation"
    },
    {
      icon: Clock,
      title: "Flexible Terms", 
      description: "Scale up or down as needed. No long-term commitments — pay only for what you use.",
      highlight: "Month-to-Month",
      highlightLabel: "Flexibility"
    },
    {
      icon: Globe,
      title: "Prime Locations",
      description: "Professional addresses in Lagos and Abuja's most prestigious business districts.",
      highlight: "5+ Locations",
      highlightLabel: "Across Nigeria"
    },
    {
      icon: TrendingUp,
      title: "Scale Seamlessly",
      description: "Start with a virtual office, grow into private spaces. Your infrastructure evolves with you.",
      highlight: "Unlimited",
      highlightLabel: "Growth Potential"
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Bank-grade security, 24/7 access control, and complete data protection.",
      highlight: "100%",
      highlightLabel: "Secure"
    },
    {
      icon: Users,
      title: "Dedicated Support",
      description: "Expert team available to ensure your workspace experience is always exceptional.",
      highlight: "24/7",
      highlightLabel: "Expert Support"
    }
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
    <section className="py-24 bg-gradient-to-b from-background via-muted/20 to-background">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block bg-secondary/10 text-secondary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            The WorkCentral Advantage
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Why Businesses Choose Us
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            More than just workspace — we're your partner in building a successful, 
            professional business infrastructure.
          </p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {values.map((value, index) => (
            <motion.div 
              key={index}
              variants={itemVariants}
              className="group relative bg-card rounded-2xl p-8 border border-border/50 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500"
            >
              {/* Icon */}
              <div className="relative mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center group-hover:from-primary/20 group-hover:to-secondary/20 transition-colors duration-300">
                  <value.icon className="h-7 w-7 text-primary" />
                </div>
              </div>

              <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                {value.title}
              </h3>
              
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {value.description}
              </p>

              {/* Highlight Metric */}
              <div className="pt-4 border-t border-border/50">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    {value.highlight}
                  </span>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">
                    {value.highlightLabel}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default ValuePropositionSection;
