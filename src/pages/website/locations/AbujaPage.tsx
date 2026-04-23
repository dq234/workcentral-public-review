import { Building2, Briefcase, Users, Video, GraduationCap, Shield } from "lucide-react";
import LocationSEOTemplate from "./components/LocationSEOTemplate";

const AbujaPage = () => {
  const services = [
    {
      title: "Virtual Office Abuja",
      description: "Prestigious business addresses in Wuse, Maitama, Central Area, and Garki. Perfect for government contractors and corporate clients.",
      href: "/services/virtual-office",
      icon: <Building2 className="h-6 w-6 text-primary" />
    },
    {
      title: "Company Registration Abuja",
      description: "Quick CAC registration with proximity to federal agencies. Business incorporation within 24-72 hours.",
      href: "/services/business-setup",
      icon: <Briefcase className="h-6 w-6 text-primary" />
    },
    {
      title: "Meeting Rooms Abuja",
      description: "Executive boardrooms and conference facilities in Abuja's prime business districts.",
      href: "/services/meeting-rooms",
      icon: <Video className="h-6 w-6 text-primary" />
    },
    {
      title: "Coworking Spaces Abuja",
      description: "Modern coworking facilities in Wuse 2, Maitama, and Central Business District.",
      href: "/spaces",
      icon: <Users className="h-6 w-6 text-primary" />
    },
    {
      title: "Government Liaison Services",
      description: "Expert support for businesses dealing with federal ministries and agencies in Abuja.",
      href: "/services/business-setup",
      icon: <Shield className="h-6 w-6 text-primary" />
    },
    {
      title: "Corporate Training Abuja",
      description: "Professional development and training programs for Abuja's business community.",
      href: "/services/training",
      icon: <GraduationCap className="h-6 w-6 text-primary" />
    }
  ];

  const testimonials = [
    {
      name: "Dr. Aminu Mohammed",
      company: "HealthTech Solutions",
      quote: "Having a WorkCentral address in Maitama elevated our credibility with government health agencies. Excellent service!",
      rating: 5
    },
    {
      name: "Grace Okonkwo",
      company: "Policy Consulting Ltd",
      quote: "The meeting rooms in Central Area are perfect for client meetings with ministry officials. Professional and convenient.",
      rating: 5
    },
    {
      name: "Yakubu Ibrahim",
      company: "Energy Solutions Nigeria",
      quote: "WorkCentral's Abuja team understands the unique needs of businesses working with federal agencies. Highly recommended.",
      rating: 5
    }
  ];

  const neighborhoods = [
    "Central Business District",
    "Maitama",
    "Wuse 2",
    "Garki",
    "Asokoro",
    "Jabi",
    "Gwarinpa",
    "Utako",
    "Wuye",
    "Life Camp",
    "Kubwa",
    "Gudu",
    "Kado",
    "Katampe"
  ];

  const localBenefits = [
    "Premium addresses near federal ministries and agencies",
    "Strategic location in Nigeria's administrative capital",
    "Expertise in government contractor compliance requirements",
    "Professional meeting facilities for official engagements",
    "Strong understanding of Abuja's business regulatory environment",
    "Network of professionals experienced with federal processes"
  ];

  return (
    <LocationSEOTemplate
      city="Abuja"
      state="FCT"
      heroDescription="Nigeria's capital city and seat of federal government. Get prestigious virtual offices, meeting rooms, and business setup services in Abuja's prime districts including Maitama, Wuse 2, and Central Area."
      services={services}
      testimonials={testimonials}
      neighborhoods={neighborhoods}
      metaTitle="Virtual Office Abuja | Business Registration FCT | Meeting Rooms | WorkCentral"
      metaDescription="Premium virtual office addresses in Abuja FCT. Fast company registration, executive meeting rooms in Maitama, Wuse, Central Area. Trusted by 3,000+ Abuja businesses and government contractors."
      metaKeywords={[
        "virtual office abuja",
        "business registration abuja",
        "company registration FCT",
        "coworking space abuja",
        "meeting rooms abuja",
        "office space abuja",
        "maitama office",
        "wuse 2 office",
        "abuja business address",
        "CAC registration abuja",
        "government contractor office abuja",
        "shared office abuja FCT"
      ]}
      localBenefits={localBenefits}
      coordinates={{ lat: 9.0579, lng: 7.4951 }}
    />
  );
};

export default AbujaPage;
