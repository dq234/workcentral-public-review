import { Building2, Briefcase, Users, Video, GraduationCap, Fuel } from "lucide-react";
import LocationSEOTemplate from "./components/LocationSEOTemplate";

const PortHarcourtPage = () => {
  const services = [
    {
      title: "Virtual Office Port Harcourt",
      description: "Professional business addresses in GRA, Old GRA, and Trans-Amadi. Ideal for oil & gas and maritime companies.",
      href: "/services/virtual-office",
      icon: <Building2 className="h-6 w-6 text-primary" />
    },
    {
      title: "Company Registration Rivers",
      description: "Fast business incorporation in Rivers State. CAC registration within 24-72 hours.",
      href: "/services/business-setup",
      icon: <Briefcase className="h-6 w-6 text-primary" />
    },
    {
      title: "Meeting Rooms Port Harcourt",
      description: "Executive meeting facilities in Port Harcourt's business districts. Perfect for oil industry meetings.",
      href: "/services/meeting-rooms",
      icon: <Video className="h-6 w-6 text-primary" />
    },
    {
      title: "Coworking Port Harcourt",
      description: "Modern workspaces in GRA and Trans-Amadi. Flexible options for professionals and startups.",
      href: "/spaces",
      icon: <Users className="h-6 w-6 text-primary" />
    },
    {
      title: "Oil & Gas Business Support",
      description: "Specialized services for oil, gas, and maritime industry businesses in the Niger Delta.",
      href: "/services/business-setup",
      icon: <Fuel className="h-6 w-6 text-primary" />
    },
    {
      title: "Technical Training",
      description: "Industry-specific training programs for Port Harcourt's energy and maritime sectors.",
      href: "/services/training",
      icon: <GraduationCap className="h-6 w-6 text-primary" />
    }
  ];

  const testimonials = [
    {
      name: "Engr. Chidi Okafor",
      company: "Niger Delta Energy Services",
      quote: "WorkCentral understands the oil and gas business. Their GRA address gave us the credibility we needed for IOC contracts.",
      rating: 5
    },
    {
      name: "Captain Emeka Onu",
      company: "Maritime Logistics Ltd",
      quote: "The meeting rooms are perfect for client presentations. Always available and professionally managed.",
      rating: 5
    },
    {
      name: "Blessing Amadi",
      company: "PH Tech Hub",
      quote: "As a startup founder, the coworking space in Trans-Amadi is exactly what I needed. Great community and facilities.",
      rating: 5
    }
  ];

  const neighborhoods = [
    "GRA Phase 1",
    "GRA Phase 2",
    "Old GRA",
    "Trans-Amadi",
    "Rumuola",
    "Abuloma",
    "Peter Odili Road",
    "Eleme Junction",
    "Rumuokoro",
    "Rumuomasi",
    "D-Line",
    "Mile 1",
    "Borokiri"
  ];

  const localBenefits = [
    "Prime addresses in Port Harcourt's oil & gas business corridor",
    "Expertise serving IOCs, oilfield services, and maritime companies",
    "Strategic location in Nigeria's oil capital",
    "Understanding of Niger Delta business environment",
    "Network of industry professionals and service providers",
    "Support for NIPEX, DPR, and industry compliance requirements"
  ];

  return (
    <LocationSEOTemplate
      city="Port Harcourt"
      state="Rivers State"
      heroDescription="Nigeria's oil capital and Niger Delta hub. Get professional virtual offices, meeting rooms, and business setup services tailored for oil & gas, maritime, and energy sector companies in Port Harcourt."
      services={services}
      testimonials={testimonials}
      neighborhoods={neighborhoods}
      metaTitle="Virtual Office Port Harcourt | Oil & Gas Business Registration | WorkCentral"
      metaDescription="Professional virtual office in Port Harcourt, Rivers State. Specialized business services for oil & gas, maritime companies. Meeting rooms in GRA, Trans-Amadi. Trusted by 2,000+ PH businesses."
      metaKeywords={[
        "virtual office port harcourt",
        "business registration rivers state",
        "company registration port harcourt",
        "coworking space port harcourt",
        "meeting rooms port harcourt",
        "office space PH",
        "GRA port harcourt office",
        "oil gas business registration",
        "port harcourt business address",
        "CAC registration rivers state",
        "oil company office port harcourt"
      ]}
      localBenefits={localBenefits}
      coordinates={{ lat: 4.8156, lng: 7.0498 }}
    />
  );
};

export default PortHarcourtPage;
