
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Building, 
  Monitor, 
  BookOpen, 
  Users, 
  ArrowRight,
  MapPin,
  CheckCircle,
  Briefcase,
  GraduationCap
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { virtualOfficePlans } from '@/pages/app/services/virtual-office/data/virtualOfficePlans';
import virtualOfficeImage from '@/assets/virtual-office-service.jpg';
import meetingRoomImage from '@/assets/meeting-room-service.jpg';
import businessSetupImage from '@/assets/business-setup-service.jpg';
import digitalToolsImage from '@/assets/digital-tools-service.jpg';

const formatNaira = (n: number) => `₦${new Intl.NumberFormat('en-NG').format(n)}`;

const ServicesSection: React.FC = () => {
  const { data: dbPrices } = useQuery({
    queryKey: ['services-min-prices'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workspace_resources')
        .select('service_category, hourly_rate, daily_rate, monthly_rate')
        .in('service_category', ['meeting-room', 'private-office', 'coworking']);
      if (error) throw error;
      const mins: Record<string, { hourly?: number; monthly?: number }> = {};
      for (const row of data || []) {
        const cat = row.service_category;
        if (!mins[cat]) mins[cat] = {};
        if (row.hourly_rate != null)
          mins[cat].hourly = Math.min(mins[cat].hourly ?? Infinity, Number(row.hourly_rate));
        if (row.monthly_rate != null)
          mins[cat].monthly = Math.min(mins[cat].monthly ?? Infinity, Number(row.monthly_rate));
      }
      return mins;
    },
    staleTime: 5 * 60 * 1000,
  });

  const voPrice = formatNaira(Math.min(...virtualOfficePlans.map((p) => p.monthlyPrice)));
  const meetingPrice = dbPrices?.['meeting-room']?.hourly ? formatNaira(dbPrices['meeting-room'].hourly) : '...';
  const privatePrice = dbPrices?.['private-office']?.monthly ? formatNaira(dbPrices['private-office'].monthly) : '...';

  const workspaceServices = [
    {
      title: "Virtual Office",
      description: "Professional business address without the overhead. Perfect for startups and remote teams.",
      icon: Building,
      image: virtualOfficeImage,
      features: [
        "Premium Lagos/Abuja business address",
        "Professional mail handling", 
        "Call answering services",
        "Meeting room access"
      ],
      linkPath: "/services/virtual-office",
      popular: true,
      price: `From ${voPrice}/month`,
      badge: "Most Popular"
    },
    {
      title: "Private Office",
      description: "Dedicated workspace for focused teams. Fully furnished and ready to use.",
      icon: Building,
      image: meetingRoomImage,
      features: [
        "Fully furnished offices",
        "24/7 secure access",
        "High-speed internet",
        "Utilities included"
      ],
      linkPath: "/services/private-offices",
      price: `From ${privatePrice}/month`
    },
    {
      title: "Meeting & Training Rooms",
      description: "Professional spaces for client meetings, workshops, and team sessions.",
      icon: Users,
      image: meetingRoomImage,
      features: [
        "Hourly & daily bookings",
        "AV equipment included",
        "Catering available",
        "Multiple locations"
      ],
      linkPath: "/services/meeting-rooms",
      price: `From ${meetingPrice}/hour`
    }
  ];

  const businessServices = [
    {
      title: "Business Management Tools",
      description: "Complete software suite to digitize and streamline your operations.",
      icon: Monitor,
      image: digitalToolsImage,
      features: [
        "CRM & customer management",
        "Accounting & invoicing",
        "Inventory tracking",
        "Analytics dashboard"
      ],
      linkPath: "/solutions/business-management-software",
      popular: true,
      price: "From ₦15,000/month",
      badge: "Essential",
      gradient: 'from-primary to-secondary'
    },
    {
      title: "Training & Consulting",
      description: "Professional development and strategic advisory for business growth.",
      icon: GraduationCap,
      image: businessSetupImage,
      features: [
        "Business strategy consulting",
        "Leadership training",
        "Technical skills courses",
        "Industry workshops"
      ],
      linkPath: "/services/training",
      price: "From ₦20,000/person"
    },
    {
      title: "Talent & Recruitment",
      description: "Find, hire, and onboard the right talent for your growing team.",
      icon: Briefcase,
      image: meetingRoomImage,
      features: [
        "Talent sourcing",
        "Skills assessment",
        "Background verification",
        "HR consulting"
      ],
      linkPath: "/recraft",
      price: "From ₦50,000"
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

  const ServiceCard = ({ service, index, variant = 'workspace' }: { service: any; index: number; variant?: string }) => (
    <motion.div 
      variants={cardVariants}
      className="group relative bg-card rounded-3xl overflow-hidden border border-border/50 hover:border-primary/30 shadow-lg hover:shadow-2xl transition-all duration-500"
    >
      {service.badge && (
        <div className={`absolute top-4 right-4 z-10 ${variant === 'business' ? 'bg-gradient-to-r from-secondary to-secondary/80' : 'bg-gradient-to-r from-primary to-primary/80'} text-primary-foreground text-xs px-3 py-1.5 rounded-full font-semibold`}>
          {service.badge}
        </div>
      )}
      
      {/* Image */}
      <div className="relative h-52 overflow-hidden">
        <img 
          src={service.image} 
          alt={service.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
        <div className="absolute bottom-4 left-4">
          <div className={`p-3 rounded-xl ${variant === 'business' ? 'bg-secondary/20 backdrop-blur-md' : 'bg-primary/20 backdrop-blur-md'}`}>
            <service.icon className={`h-6 w-6 ${variant === 'business' ? 'text-secondary' : 'text-primary'}`} />
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h4 className="text-xl font-bold group-hover:text-primary transition-colors">
            {service.title}
          </h4>
        </div>
        
        <p className="text-muted-foreground mb-4 leading-relaxed line-clamp-2">
          {service.description}
        </p>

        {/* Price Badge */}
        <div className={`inline-flex items-center gap-2 ${variant === 'business' ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'} px-3 py-1.5 rounded-full text-sm font-semibold mb-4`}>
          {service.price}
        </div>
        
        <ul className="space-y-2 mb-6">
          {service.features.slice(0, 3).map((feature: string, idx: number) => (
            <li key={idx} className="flex items-center text-sm text-muted-foreground">
              <CheckCircle className={`h-4 w-4 mr-2 flex-shrink-0 ${variant === 'business' ? 'text-secondary' : 'text-primary'}`} />
              {feature}
            </li>
          ))}
        </ul>
        
        <Button
          asChild 
          className={`w-full ${variant === 'business' ? 'bg-gradient-to-r from-secondary to-secondary/90' : 'bg-gradient-to-r from-primary to-primary/90'} text-primary-foreground font-semibold hover:shadow-lg transition-all duration-300 group-hover:gap-3`}
        >
          <Link to={service.linkPath} className="flex items-center justify-center gap-2">
            Learn More
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </div>
    </motion.div>
  );

  return (
    <section className="py-24 bg-gradient-to-b from-muted/30 via-background to-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div 
          className="text-center mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            Complete Solutions
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Everything Your Business Needs
          </h2>
          <p className="text-xl text-muted-foreground max-w-4xl mx-auto leading-relaxed">
            From premium workspaces to powerful business tools, we provide end-to-end solutions 
            for Nigerian entrepreneurs and enterprises.
          </p>
        </motion.div>

        {/* Workspace Solutions */}
        <div className="mb-20">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-2xl md:text-3xl font-bold mb-2">
                Workspace Solutions
              </h3>
              <p className="text-muted-foreground">Premium physical and virtual office spaces</p>
            </div>
            <div className="hidden md:flex items-center gap-2 text-sm bg-success/10 text-success px-3 py-1.5 rounded-full">
              <MapPin className="h-4 w-4" />
              <span>Available across Lagos & Abuja</span>
            </div>
          </div>
          
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {workspaceServices.map((service, index) => (
              <ServiceCard key={index} service={service} index={index} variant="workspace" />
            ))}
          </motion.div>
        </div>

        {/* Business Solutions */}
        <div>
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-2xl md:text-3xl font-bold mb-2">
                Business Solutions
              </h3>
              <p className="text-muted-foreground">Tools, training, and talent to accelerate growth</p>
            </div>
            <div className="hidden md:flex items-center gap-2 text-sm bg-info/10 text-info px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 bg-info rounded-full animate-pulse" />
              <span>End-to-end support</span>
            </div>
          </div>
          
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {businessServices.map((service, index) => (
              <ServiceCard key={index} service={service} index={index} variant="business" />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
