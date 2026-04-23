import { Building2, Briefcase, Users, Video, GraduationCap, Factory } from "lucide-react";
import LocationSEOTemplate from "./components/LocationSEOTemplate";

const KanoPage = () => {
  const services = [
    {
      title: "Virtual Office Kano",
      description: "Professional business addresses in Nassarawa, Sabon Gari, and Bompai. Gateway to Northern Nigeria markets.",
      href: "/services/virtual-office",
      icon: <Building2 className="h-6 w-6 text-primary" />
    },
    {
      title: "Company Registration Kano",
      description: "Fast business incorporation in Kano State. CAC registration with Northern region expertise.",
      href: "/services/business-setup",
      icon: <Briefcase className="h-6 w-6 text-primary" />
    },
    {
      title: "Meeting Rooms Kano",
      description: "Professional meeting facilities for trade meetings, business negotiations, and corporate events.",
      href: "/services/meeting-rooms",
      icon: <Video className="h-6 w-6 text-primary" />
    },
    {
      title: "Coworking Spaces Kano",
      description: "Modern workspaces for Kano's entrepreneurs, traders, and remote professionals.",
      href: "/spaces",
      icon: <Users className="h-6 w-6 text-primary" />
    },
    {
      title: "Manufacturing Support",
      description: "Specialized services for textile, leather, and manufacturing businesses in Kano's industrial zones.",
      href: "/services/business-setup",
      icon: <Factory className="h-6 w-6 text-primary" />
    },
    {
      title: "Trade & Export Training",
      description: "Training programs on export procedures, trade finance, and cross-border business.",
      href: "/services/training",
      icon: <GraduationCap className="h-6 w-6 text-primary" />
    }
  ];

  const testimonials = [
    {
      name: "Alhaji Musa Dantata",
      company: "Kano Textiles Ltd",
      quote: "WorkCentral helped us formalize our textile business with proper registration and a professional address. Excellent service.",
      rating: 5
    },
    {
      name: "Fatima Kabir",
      company: "Northern Tech Solutions",
      quote: "The coworking space in Kano is perfect for our tech team. Modern facilities in the heart of the city.",
      rating: 5
    },
    {
      name: "Abubakar Sani",
      company: "Export Trading Co",
      quote: "Having a professional office address in Kano strengthened our relationships with international buyers.",
      rating: 5
    }
  ];

  const neighborhoods = [
    "Nassarawa",
    "Sabon Gari",
    "Bompai",
    "Fagge",
    "Kofar Mata",
    "Hotoro",
    "Kwari Market",
    "Zoo Road",
    "France Road",
    "Ibrahim Taiwo Road",
    "Kofar Ruwa",
    "Tarauni"
  ];

  const localBenefits = [
    "Gateway to Northern Nigeria and trans-Saharan trade routes",
    "Expertise in manufacturing and industrial business setup",
    "Strong connections to Kano's trading community",
    "Support for textile, leather, and agricultural businesses",
    "Understanding of Northern business culture and practices",
    "Strategic location for West African regional trade"
  ];

  return (
    <LocationSEOTemplate
      city="Kano"
      state="Kano State"
      heroDescription="Nigeria's commercial gateway to the North and historic center of trade. Get professional virtual offices, meeting rooms, and business setup services in Kano. Ideal for manufacturing, trading, and regional expansion."
      services={services}
      testimonials={testimonials}
      neighborhoods={neighborhoods}
      metaTitle="Virtual Office Kano | Business Registration Kano State | WorkCentral"
      metaDescription="Professional virtual office in Kano, Northern Nigeria. Fast company registration, meeting rooms in Nassarawa, Sabon Gari. Manufacturing and trade business support. Trusted by 1,000+ Kano businesses."
      metaKeywords={[
        "virtual office kano",
        "business registration kano",
        "company registration kano state",
        "coworking space kano",
        "meeting rooms kano",
        "office space kano",
        "kano business address",
        "CAC registration kano",
        "manufacturing business kano",
        "trade business kano",
        "northern nigeria office"
      ]}
      localBenefits={localBenefits}
      coordinates={{ lat: 12.0022, lng: 8.5920 }}
    />
  );
};

export default KanoPage;
