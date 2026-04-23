
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Star, ArrowRight, Quote } from 'lucide-react';

interface ClientReview {
  name: string;
  role: string;
  testimonial: string;
  rating: number;
  date: string;
  gradient: string;
}

const SuccessStoriesSection: React.FC = () => {
  const reviews: ClientReview[] = [
    {
      name: "Johnmark Uzoaga",
      role: "Business Professional",
      testimonial: "My experience with them was wonderful. Steady electricity, unlimited internet access, comfortable meeting rooms and training rooms large enough to contain 50 people. Located in one of the finest estates in Surulere. I can guarantee you that it is worth it.",
      rating: 5,
      date: "June 2022",
      gradient: 'from-primary to-primary/70'
    },
    {
      name: "Abiodun Ola", 
      role: "Startup Founder",
      testimonial: "Workcentral Hub is a fine co-working space to setup as a start-up. It's located in the center of Lagos with easy access, friendly staff, constant electricity and of course, it is affordable.",
      rating: 5,
      date: "November 2022",
      gradient: 'from-secondary to-secondary/70'
    },
    {
      name: "Bolanle Owolabi",
      role: "Entrepreneur",
      testimonial: "Absolutely a nice working environment, perfect for emerging Businesses. I must truly commend the team for doing a great job at managing the facility. I will recommend WorkCentral to any serious startup and upcoming entrepreneur in Lagos.",
      rating: 5,
      date: "January 2022",
      gradient: 'from-primary to-secondary'
    },
    {
      name: "Audu Moses",
      role: "Team Lead",
      testimonial: "A lovely team space where you can meet and accomplish tasks. It's an ideal office address for a startup company. Reliable internet access with good electricity. The environment is air-conditioned. All at very affordable prices.",
      rating: 5,
      date: "June 2022",
      gradient: 'from-secondary to-primary'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
    }
  };

  return (
    <section className="py-24 bg-gradient-to-b from-muted/30 via-background to-muted/30">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            Client Reviews
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            What Our Clients Say
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Real feedback from professionals and businesses who use WorkCentral 
            for their workspace needs.
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-primary text-primary" />
              ))}
            </div>
            <span className="text-lg font-semibold">4.8/5</span>
            <span className="text-muted-foreground">from Google Reviews</span>
          </div>
        </motion.div>
        
        <motion.div 
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {reviews.map((review, index) => (
            <motion.div 
              key={index}
              variants={cardVariants}
              className="group relative bg-card rounded-3xl p-8 border border-border/50 hover:border-primary/30 hover:shadow-xl transition-all duration-500"
            >
              {/* Quote Icon */}
              <div className="absolute top-6 right-6">
                <Quote className="h-10 w-10 text-primary/10 group-hover:text-primary/20 transition-colors" />
              </div>
              
              {/* Header */}
              <div className="flex items-start gap-4 mb-6">
                <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${review.gradient} flex items-center justify-center text-2xl font-bold text-primary-foreground shadow-lg`}>
                  {review.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                    {review.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{review.role}</p>
                  
                  {/* Rating */}
                  <div className="flex items-center gap-1 mt-2">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Testimonial */}
              <blockquote className="text-muted-foreground mb-6 leading-relaxed text-lg italic">
                "{review.testimonial}"
              </blockquote>
              
              {/* Date & Source */}
              <div className="flex items-center justify-between pt-6 border-t border-border/50">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{review.date}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span>Google Review</span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
        
        {/* Bottom CTA */}
        <motion.div 
          className="text-center mt-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <div className="inline-block bg-card rounded-3xl p-8 border border-border/50 shadow-lg">
            <h3 className="text-2xl font-bold mb-4">Ready to Experience WorkCentral?</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Join our growing community of professionals and businesses.
            </p>
            <Button 
              asChild 
              className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-8 py-3 font-semibold hover:shadow-lg transition-all duration-300 group"
            >
              <Link to="/spaces" className="flex items-center gap-2">
                Get Started Today
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SuccessStoriesSection;
