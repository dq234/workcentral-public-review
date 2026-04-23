import { Building2, Briefcase, Users, Video, GraduationCap, Leaf } from "lucide-react";
import LocationSEOTemplate from "./components/LocationSEOTemplate";

const IbadanPage = () => {
  const services = [
    {
      title: "Virtual Office Ibadan",
      description: "Professional business addresses in Bodija, Ring Road, and Challenge areas. Affordable options for growing businesses.",
      href: "/services/virtual-office",
      icon: <Building2 className="h-6 w-6 text-primary" />
    },
    {
      title: "Company Registration Oyo",
      description: "Fast CAC registration and business setup in Oyo State. Complete incorporation within 24-72 hours.",
      href: "/services/business-setup",
      icon: <Briefcase className="h-6 w-6 text-primary" />
    },
    {
      title: "Meeting Rooms Ibadan",
      description: "Professional meeting spaces across Ibadan for business meetings and corporate events.",
      href: "/services/meeting-rooms",
      icon: <Video className="h-6 w-6 text-primary" />
    },
    {
      title: "Coworking Spaces Ibadan",
      description: "Modern coworking facilities for Ibadan's growing community of entrepreneurs and remote workers.",
      href: "/spaces",
      icon: <Users className="h-6 w-6 text-primary" />
    },
    {
      title: "Agribusiness Support",
      description: "Specialized business services for agricultural and food processing companies in the region.",
      href: "/services/business-setup",
      icon: <Leaf className="h-6 w-6 text-primary" />
    },
    {
      title: "Business Training",
      description: "Entrepreneurship and skills development programs for Ibadan's business community.",
      href: "/services/training",
      icon: <GraduationCap className="h-6 w-6 text-primary" />
    }
  ];

  const testimonials = [
    {
      name: "Prof. Adeniyi Kolawole",
      company: "UI Ventures",
      quote: "WorkCentral's Ibadan office helped my university spin-off company get established quickly. Great support for academic entrepreneurs.",
      rating: 5
    },
    {
      name: "Toyin Adesanya",
      company: "AgriTech Oyo",
      quote: "The coworking space in Bodija is perfect for our agtech startup. Affordable and professional.",
      rating: 5
    },
    {
      name: "Olumide Adekunle",
      company: "Ibadan E-commerce",
      quote: "Having a professional business address in Ibadan boosted our credibility with suppliers and customers.",
      rating: 5
    }
  ];

  const neighborhoods = [
    "Bodija",
    "Ring Road",
    "Challenge",
    "Dugbe",
    "Mokola",
    "Jericho",
    "Oluyole",
    "Agodi",
    "University of Ibadan",
    "Sango",
    "Apata",
    "Iwo Road",
    "Oke-Ado"
  ];

  const localBenefits = [
    "Cost-effective business addresses in Nigeria's largest city by area",
    "Strategic location between Lagos and Northern Nigeria",
    "Strong connections to Oyo State government and agencies",
    "Support for agribusiness and food processing industries",
    "Access to University of Ibadan's talent pool and resources",
    "Growing tech ecosystem and startup community"
  ];

  return (
    <LocationSEOTemplate
      city="Ibadan"
      state="Oyo State"
      heroDescription="Nigeria's largest city by geographical area and the heart of Southwest Nigeria. Get affordable virtual offices, meeting rooms, and business setup services in Ibadan. Perfect for agribusiness, education, and regional enterprises."
      services={services}
      testimonials={testimonials}
      neighborhoods={neighborhoods}
      metaTitle="Virtual Office Ibadan | Business Registration Oyo State | WorkCentral"
      metaDescription="Affordable virtual office in Ibadan, Oyo State. Fast company registration, meeting rooms in Bodija, Ring Road. Perfect for agribusiness and education sector. Trusted by 1,500+ Ibadan businesses."
      metaKeywords={[
        "virtual office ibadan",
        "business registration oyo state",
        "company registration ibadan",
        "coworking space ibadan",
        "meeting rooms ibadan",
        "office space ibadan",
        "bodija office",
        "ibadan business address",
        "CAC registration oyo state",
        "agribusiness ibadan",
        "shared office ibadan"
      ]}
      localBenefits={localBenefits}
      coordinates={{ lat: 7.3776, lng: 3.9470 }}
    />
  );
};

export default IbadanPage;
