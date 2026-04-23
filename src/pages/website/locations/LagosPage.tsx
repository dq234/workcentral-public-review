import { Building2, Briefcase, Users, Phone, Video, GraduationCap } from "lucide-react";
import LocationSEOTemplate from "./components/LocationSEOTemplate";

const LagosPage = () => {
  const services = [
    {
      title: "Virtual Office Lagos",
      description: "Premium business address in Lagos Island, Victoria Island, and Lekki. Professional mail handling and call answering services.",
      href: "/services/virtual-office",
      icon: <Building2 className="h-6 w-6 text-primary" />
    },
    {
      title: "Company Registration Lagos",
      description: "Fast CAC registration and business incorporation services. Get your company registered within 24-48 hours.",
      href: "/services/business-setup",
      icon: <Briefcase className="h-6 w-6 text-primary" />
    },
    {
      title: "Meeting Rooms Lagos",
      description: "Book professional meeting rooms in Lagos for client meetings, presentations, and team sessions.",
      href: "/services/meeting-rooms",
      icon: <Video className="h-6 w-6 text-primary" />
    },
    {
      title: "Coworking Spaces Lagos",
      description: "Flexible workspace solutions across Lagos. Hot desks, dedicated desks, and private offices available.",
      href: "/spaces",
      icon: <Users className="h-6 w-6 text-primary" />
    },
    {
      title: "HR & Recruitment Lagos",
      description: "Find top talent in Lagos with our comprehensive recruitment and HR consulting services.",
      href: "/services/hr-recruitment",
      icon: <Users className="h-6 w-6 text-primary" />
    },
    {
      title: "Training & Development",
      description: "Professional training programs and corporate workshops for Lagos businesses.",
      href: "/services/training",
      icon: <GraduationCap className="h-6 w-6 text-primary" />
    }
  ];

  const testimonials = [
    {
      name: "Adebayo Ogunlesi",
      company: "TechStartup Nigeria",
      quote: "WorkCentral's virtual office in Victoria Island gave my startup the professional image we needed to land our first major client.",
      rating: 5
    },
    {
      name: "Chioma Nwosu",
      company: "Fashion House Lagos",
      quote: "The meeting rooms in Lekki are perfect for client presentations. Clean, professional, and always available when I need them.",
      rating: 5
    },
    {
      name: "Emmanuel Adeyemi",
      company: "Fintech Solutions Ltd",
      quote: "From company registration to virtual office setup, WorkCentral handled everything. We were operational in Lagos within a week.",
      rating: 5
    }
  ];

  const neighborhoods = [
    "Victoria Island",
    "Lagos Island",
    "Lekki Phase 1",
    "Ikoyi",
    "Ikeja GRA",
    "Surulere",
    "Yaba",
    "Apapa",
    "Ogudu",
    "Gbagada",
    "Maryland",
    "Anthony Village",
    "Ogba",
    "Oshodi",
    "Festac Town"
  ];

  const localBenefits = [
    "Prime business addresses in Victoria Island, Lagos Island, and Lekki",
    "24/7 access to meeting rooms and coworking spaces across Lagos",
    "Expert knowledge of Lagos business landscape and regulations",
    "Strong network of local professionals and service providers",
    "Fast CAC registration with Lagos State compliance",
    "Multilingual support staff familiar with Lagos business culture"
  ];

  return (
    <LocationSEOTemplate
      city="Lagos"
      state="Lagos State"
      heroDescription="Nigeria's commercial capital and Africa's largest city. Get premium virtual offices, meeting rooms, and complete business setup services in Lagos. Trusted by 5,000+ businesses across Lagos Island, Victoria Island, Lekki, and Ikeja."
      services={services}
      testimonials={testimonials}
      neighborhoods={neighborhoods}
      metaTitle="Virtual Office Lagos | Business Registration & Coworking Spaces | WorkCentral"
      metaDescription="Get a premium virtual office address in Lagos, Nigeria. Fast company registration, professional meeting rooms, and coworking spaces in Victoria Island, Lekki, Ikeja. Trusted by 5,000+ Lagos businesses."
      metaKeywords={[
        "virtual office lagos",
        "business registration lagos",
        "company registration lagos",
        "coworking space lagos",
        "meeting rooms lagos",
        "office space lagos",
        "victoria island office",
        "lekki office space",
        "lagos business address",
        "CAC registration lagos",
        "office for rent lagos",
        "shared office lagos"
      ]}
      localBenefits={localBenefits}
      coordinates={{ lat: 6.5244, lng: 3.3792 }}
    />
  );
};

export default LagosPage;
