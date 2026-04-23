
import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Award, Clock, Headphones, Globe, Zap, Trophy } from 'lucide-react';

const TrustSection: React.FC = () => {
  const trustIndicators = [
    {
      icon: Shield,
      title: 'Enterprise Security',
      description: '24/7 access control, CCTV monitoring, and secure data handling',
      metric: '100%',
      metricLabel: 'Secure'
    },
    {
      icon: Award,
      title: 'Premium Quality',
      description: 'Top-tier facilities with modern amenities and professional management',
      metric: '98%',
      metricLabel: 'Satisfaction'
    },
    {
      icon: Clock,
      title: 'Always Available',
      description: 'Round-the-clock access to workspaces and support when you need it',
      metric: '24/7',
      metricLabel: 'Access'
    },
    {
      icon: Headphones,
      title: 'Dedicated Support',
      description: 'Expert team ready to assist with any workspace or service needs',
      metric: '<2hr',
      metricLabel: 'Response'
    },
    {
      icon: Globe,
      title: 'Prime Locations',
      description: 'Strategic addresses in Nigeria\'s top business districts',
      metric: '5+',
      metricLabel: 'Locations'
    },
    {
      icon: Zap,
      title: 'Instant Activation',
      description: 'Same-day booking and activation for most services',
      metric: 'Same Day',
      metricLabel: 'Setup'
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
    <section className="py-24 bg-gradient-to-br from-foreground via-foreground/95 to-foreground relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <motion.div 
          className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
        <motion.div 
          className="absolute bottom-20 right-10 w-72 h-72 bg-secondary/10 rounded-full blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.3, 0.5] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 bg-warning/20 text-warning px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            <Trophy className="h-4 w-4" />
            Award-Winning Provider
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-background">
            Built for Business Success
          </h2>
          <p className="text-xl text-background/70 max-w-3xl mx-auto">
            Recognized as Workspace Solutions Company of the Year 2026 in West Africa.
            Nigerian businesses trust WorkCentral for premium workspace solutions 
            and reliable business infrastructure.
          </p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {trustIndicators.map((item, index) => (
            <motion.div 
              key={index}
              variants={itemVariants}
              className="group bg-background/5 backdrop-blur-md border border-background/10 rounded-2xl p-6 hover:bg-background/10 hover:border-primary/30 transition-all duration-300"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 group-hover:from-primary/30 group-hover:to-secondary/30 transition-colors">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-background mb-1 group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-background/60 text-sm mb-3 leading-relaxed">
                    {item.description}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-primary">{item.metric}</span>
                    <span className="text-xs text-background/50 uppercase tracking-wider">{item.metricLabel}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom Stats Bar */}
        <motion.div 
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          {[
            { value: '5+', label: 'Premium Locations' },
            { value: '24/7', label: 'Access Available' },
            { value: '<2hr', label: 'Support Response' },
            { value: '4.8★', label: 'Client Rating' }
          ].map((stat, index) => (
            <div key={index} className="text-center p-4">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-1">{stat.value}</div>
              <div className="text-sm text-background/60">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default TrustSection;
