
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Users, Search, Target, CheckCircle, Star, Trophy, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import recruitmentHero from '@/assets/recruitment-hero.jpg';
import { resolveCtaHref } from '@/lib/journeys/resolveServiceJourney';

const RecruitmentServicePage = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    const { href } = resolveCtaHref({
      serviceKey: 'recruitment',
      intent: 'explore',
      query: { source: 'services-recruitment' },
    });
    navigate(href);
  };

  const services = [
    {
      icon: Search,
      title: "Executive Search",
      description: "Find top-tier executives and senior management for your organization.",
      features: ["C-Level recruitment", "Board appointments", "Succession planning"]
    },
    {
      icon: Users,
      title: "Volume Recruitment",
      description: "Efficiently hire multiple candidates across various roles and departments.",
      features: ["Graduate recruitment", "Seasonal hiring", "Bulk recruitment"]
    },
    {
      icon: Target,
      title: "Specialized Recruitment",
      description: "Expert recruitment for niche industries and technical positions.",
      features: ["IT & Tech roles", "Healthcare professionals", "Engineering positions"]
    }
  ];

  const process = [
    { step: 1, title: "Requirements Analysis", description: "We understand your specific hiring needs and company culture" },
    { step: 2, title: "Candidate Sourcing", description: "Access our extensive network and advanced sourcing techniques" },
    { step: 3, title: "Screening & Assessment", description: "Comprehensive evaluation including skills and cultural fit" },
    { step: 4, title: "Client Presentation", description: "Present only the most qualified candidates with detailed profiles" },
    { step: 5, title: "Interview Coordination", description: "Manage the entire interview process and feedback loop" },
    { step: 6, title: "Onboarding Support", description: "Ensure smooth transition and successful placement" }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      title: "HR Director",
      company: "TechFlow Solutions",
      content: "WorkCentral helped us find exceptional talent quickly. Their understanding of our industry is impressive.",
      rating: 5
    },
    {
      name: "Michael Chen",
      title: "CEO",
      company: "InnovateNG",
      content: "The quality of candidates presented was outstanding. They saved us months of recruitment time.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src={recruitmentHero}
            alt="Professional recruitment services"
            className="w-full h-full object-cover"
          />
          {/* Multi-layered overlays for depth */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-slate-800/90 to-rose-900/85"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/40 via-transparent to-rose-900/30"></div>
        </div>

        {/* Animated Background Elements */}
        <div className="absolute inset-0 z-10">
          <motion.div
            className="absolute top-20 left-10 w-2 h-2 bg-rose-400/30 rounded-full"
            animate={{
              y: [0, -20, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute top-40 right-20 w-3 h-3 bg-blue-400/20 rounded-full"
            animate={{
              y: [0, -30, 0],
              x: [0, 10, 0],
              opacity: [0.2, 0.6, 0.2],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2,
            }}
          />
          <motion.div
            className="absolute bottom-32 left-1/4 w-1.5 h-1.5 bg-amber-400/25 rounded-full"
            animate={{
              y: [0, -15, 0],
              opacity: [0.25, 0.7, 0.25],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
          />
        </div>

        {/* Content */}
        <div className="relative z-20 container mx-auto px-4">
          <div className="max-w-5xl mx-auto text-center">
            {/* Main Headline */}
            <motion.h1 
              className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 leading-tight"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <span className="text-white drop-shadow-2xl">Find the Right</span>
              <br />
              <span className="bg-gradient-to-r from-rose-400 via-pink-400 to-rose-500 bg-clip-text text-transparent drop-shadow-2xl font-black">
                Talent
              </span>
              <br />
              <span className="text-white drop-shadow-2xl">for Your Business</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p 
              className="text-xl md:text-2xl text-gray-200 mb-12 max-w-4xl mx-auto leading-relaxed font-medium drop-shadow-lg"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            >
              Connect with top professionals across Nigeria through our comprehensive recruitment 
              and talent acquisition services. From executive search to volume hiring.
            </motion.p>
            
            {/* Trust Indicators */}
            <motion.div 
              className="flex flex-wrap justify-center gap-8 mb-12"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            >
              <motion.div 
                className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3 border border-white/20"
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.15)" }}
                transition={{ duration: 0.2 }}
              >
                <Users className="h-6 w-6 text-rose-400" />
                <span className="font-semibold text-white drop-shadow-sm">5,000+ Candidates</span>
              </motion.div>
              <motion.div 
                className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3 border border-white/20"
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.15)" }}
                transition={{ duration: 0.2 }}
              >
                <Trophy className="h-6 w-6 text-rose-400" />
                <span className="font-semibold text-white drop-shadow-sm">250+ Successful Placements</span>
              </motion.div>
              <motion.div 
                className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3 border border-white/20"
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.15)" }}
                transition={{ duration: 0.2 }}
              >
                <Clock className="h-6 w-6 text-rose-400" />
                <span className="font-semibold text-white drop-shadow-sm">Average 14 Days to Hire</span>
              </motion.div>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div 
              className="flex flex-col sm:flex-row gap-6 justify-center"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Button 
                  size="lg" 
                  onClick={handleGetStarted}
                  className="text-lg px-10 py-6 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-semibold rounded-full shadow-2xl border-0 hover:shadow-rose-500/25 transition-all duration-300"
                >
                  Start Hiring <ArrowRight className="ml-3 h-6 w-6" />
                </Button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Button 
                  variant="outline" 
                  size="lg"
                  className="text-lg px-10 py-6 bg-white/10 backdrop-blur-sm text-white border-white/30 hover:bg-white/20 hover:border-white/50 font-semibold rounded-full transition-all duration-300"
                  onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  View Services
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Glass morphism decoration */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background/80 to-transparent backdrop-blur-sm z-10"></div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Comprehensive Recruitment Services
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From entry-level positions to C-suite executives, we provide tailored recruitment 
              solutions for every hiring need.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service, index) => {
              const IconComponent = service.icon;
              return (
                <motion.div 
                  key={index} 
                  className="bg-rose-50 p-8 rounded-xl hover:shadow-lg transition-shadow"
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <motion.div 
                    className="w-12 h-12 bg-rose-100 rounded-lg flex items-center justify-center mb-6"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <IconComponent className="h-6 w-6 text-rose-600" />
                  </motion.div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{service.title}</h3>
                  <p className="text-gray-600 mb-6">{service.description}</p>
                  <ul className="space-y-2">
                    {service.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-gray-700">
                        <CheckCircle className="h-4 w-4 text-rose-600" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Our Proven Recruitment Process
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              A systematic approach that ensures we find the perfect match for your organization.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              {process.map((item, index) => (
                <motion.div 
                  key={index} 
                  className="flex items-start gap-6"
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <motion.div 
                    className="w-12 h-12 bg-rose-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0"
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.2 }}
                  >
                    {item.step}
                  </motion.div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-600">{item.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Client Success Stories
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how we've helped businesses across Nigeria find their ideal candidates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gray-50 p-8 rounded-xl">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">"{testimonial.content}"</p>
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-gray-600">{testimonial.title}, {testimonial.company}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-rose-600 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-6">
              Ready to Find Your Next Great Hire?
            </h2>
            <p className="text-xl opacity-90 mb-10 max-w-3xl mx-auto">
              Let our recruitment experts help you build the team that will drive your business forward. 
              Get started with a free consultation today.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button 
                size="lg" 
                variant="secondary"
                onClick={handleGetStarted}
                className="text-lg px-8 py-4"
              >
                Start Your Search <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="text-lg px-8 py-4 border-white text-white hover:bg-white hover:text-rose-600"
                onClick={() => window.location.href = 'tel:+2342018880236'}
              >
                Schedule Consultation
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
              <div className="flex flex-col items-center">
                <Users className="h-8 w-8 mb-4 opacity-80" />
                <h3 className="font-semibold mb-2">Expert Recruiters</h3>
                <p className="opacity-80">Experienced professionals</p>
              </div>
              <div className="flex flex-col items-center">
                <Target className="h-8 w-8 mb-4 opacity-80" />
                <h3 className="font-semibold mb-2">Targeted Search</h3>
                <p className="opacity-80">Industry-specific expertise</p>
              </div>
              <div className="flex flex-col items-center">
                <Trophy className="h-8 w-8 mb-4 opacity-80" />
                <h3 className="font-semibold mb-2">Proven Results</h3>
                <p className="opacity-80">95% placement success rate</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default RecruitmentServicePage;
