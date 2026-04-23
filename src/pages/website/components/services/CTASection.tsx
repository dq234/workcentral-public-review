
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { ArrowRight, Phone, MessageCircle, Calendar, CheckCircle } from 'lucide-react';

const CTASection: React.FC = () => {
  const benefits = [
    'No setup fees or hidden charges',
    'Flexible terms — cancel anytime',
    'Same-day booking available',
    'Dedicated account manager'
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-primary via-primary/95 to-primary/90 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <motion.div 
          className="absolute top-10 left-10 w-40 h-40 bg-background/10 rounded-full blur-2xl"
          animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
        <motion.div 
          className="absolute bottom-10 right-10 w-60 h-60 bg-background/10 rounded-full blur-3xl"
          animate={{ scale: [1.3, 1, 1.3], opacity: [0.4, 0.2, 0.4] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
        <motion.div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-background/5 rounded-full blur-3xl"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-6xl font-bold mb-6 text-primary-foreground leading-tight">
              Ready to Transform{' '}
              <span className="block">Your Business?</span>
            </h2>
            
            <p className="text-xl md:text-2xl mb-10 max-w-3xl mx-auto text-primary-foreground/80 leading-relaxed">
              Join 2,500+ successful businesses who trust West Africa's award-winning 
              workspace solutions provider. Start with a workspace, grow with our complete ecosystem.
            </p>

            {/* Benefits List */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {benefits.map((benefit, index) => (
                <motion.div 
                  key={index}
                  className="flex items-center gap-2 bg-background/10 backdrop-blur-sm px-4 py-2 rounded-full"
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <CheckCircle className="h-4 w-4 text-secondary" />
                  <span className="text-sm font-medium text-primary-foreground">{benefit}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
          
          {/* CTA Buttons */}
          <motion.div 
            className="flex flex-col sm:flex-row justify-center gap-4 mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <Button 
              size="lg" 
              className="bg-foreground text-background hover:bg-foreground/90 text-lg px-10 py-6 font-semibold shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105 group"
              asChild
            >
              <Link to="/spaces" className="flex items-center">
                Book A Space Now
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            
            <Button 
              size="lg" 
              variant="outline" 
              className="border-2 border-primary-foreground/30 bg-background/10 backdrop-blur-sm text-primary-foreground hover:bg-background/20 text-lg px-10 py-6 font-semibold transition-all duration-300 hover:scale-105"
              asChild
            >
              <Link to="/book" className="flex items-center">
                <Calendar className="mr-2 h-5 w-5" />
                Schedule Consultation
              </Link>
            </Button>
          </motion.div>

          {/* Contact Options */}
          <motion.div 
            className="flex flex-wrap justify-center items-center gap-8 text-primary-foreground/70"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <a 
              href="tel:+2349162157000" 
              className="flex items-center gap-2 hover:text-primary-foreground transition-colors group"
            >
              <Phone className="h-4 w-4 group-hover:scale-110 transition-transform" />
              <span>+234 916 215 7000</span>
            </a>
            <a 
              href="https://wa.me/2349162157000?text=Hi%2C%20I%27m%20interested%20in%20WorkCentral%20services."
              target="_blank"
              rel="noopener noreferrer" 
              className="flex items-center gap-2 hover:text-primary-foreground transition-colors group"
            >
              <MessageCircle className="h-4 w-4 group-hover:scale-110 transition-transform" />
              <span>WhatsApp Us</span>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
