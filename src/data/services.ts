export const SERVICES_CONTENT = {
  virtualOffice: {
    title: "Virtual Office Solutions",
    shortDescription: "Professional business addresses and mail handling services across major Nigerian cities.",
    fullDescription: "Establish your business presence with our premium virtual office services. Get a prestigious business address, professional mail handling, call forwarding, and access to meeting rooms when needed.",
    features: [
      "Premium business addresses in Lagos, Abuja, and Port Harcourt",
      "Professional mail receiving and forwarding services",
      "Dedicated business phone line with call forwarding",
      "Access to meeting rooms and conference facilities",
      "Business registration and compliance support",
      "Digital mail scanning and notification services",
      "Anytime Mailbox partnership for enhanced mail services"
    ],
    partnerships: [
      {
        name: "Anytime Mailbox",
        description: "Enhanced mail handling services at our Alaka Estate location",
        url: "https://www.anytimemailbox.com/s/surulere-5-alhaji-tokan-street-alaka-estate",
        location: "5 Alhaji Tokan Street, Alaka Estate, Surulere"
      }
    ],
    pricing: {
      basic: "₦25,000/month",
      premium: "₦45,000/month",
      enterprise: "₦75,000/month"
    }
  },
  physicalOffice: {
    title: "Physical Office Spaces",
    shortDescription: "Flexible private offices and shared workspaces in prime business locations.",
    fullDescription: "Choose from private offices, shared workspaces, or dedicated desks in our modern, fully-equipped business centers across Nigeria's major commercial hubs.",
    features: [
      "Private offices from 1-20 person capacity",
      "Shared coworking spaces with flexible membership",
      "High-speed internet and modern office equipment",
      "24/7 secure access with reception services",
      "Meeting rooms and conference facilities included",
      "Kitchen facilities and business lounge access"
    ],
    pricing: {
      hotDesk: "₦15,000/month",
      dedicatedDesk: "₦35,000/month",
      privateOffice: "From ₦150,000/month"
    }
  },
  businessSetup: {
    title: "Business Registration & Setup",
    shortDescription: "Complete business registration and setup services for Nigerian and international companies.",
    fullDescription: "Streamline your business registration process with our comprehensive setup services. We handle everything from name registration to tax ID acquisition and compliance setup.",
    features: [
      "Business name registration and approval",
      "CAC incorporation and documentation",
      "Tax identification number (TIN) acquisition",
      "Bank account opening assistance",
      "Regulatory compliance setup",
      "Post-incorporation filing and maintenance"
    ],
    pricing: {
      basic: "₦75,000",
      standard: "₦125,000",
      premium: "₦200,000"
    }
  },
  talentSolutions: {
    title: "Talent Acquisition & HR",
    shortDescription: "Professional recruitment, staffing, and human resources management services.",
    fullDescription: "Access top talent and streamline your HR processes with our comprehensive talent solutions. From recruitment to payroll management, we've got you covered.",
    features: [
      "Executive and professional recruitment",
      "Contract and temporary staffing",
      "HR policy development and implementation",
      "Payroll processing and tax compliance",
      "Employee training and development programs",
      "Performance management systems"
    ],
    pricing: {
      recruitment: "15% of annual salary",
      hrManagement: "₦50,000/month per employee",
      payroll: "₦5,000/month per employee"
    }
  },
  digitalTools: {
    title: "Digital Business Tools",
    shortDescription: "Comprehensive suite of digital tools to manage and grow your business operations.",
    fullDescription: "Leverage technology to streamline your business operations with our integrated suite of digital tools including CRM, accounting, project management, and more.",
    features: [
      "Customer relationship management (CRM)",
      "Accounting and financial management",
      "Project management and collaboration tools",
      "Marketing automation and analytics",
      "Document management and e-signature",
      "Business intelligence and reporting"
    ],
    pricing: {
      starter: "₦25,000/month",
      professional: "₦50,000/month",
      enterprise: "₦100,000/month"
    }
  },
  training: {
    title: "Training & Consulting Services",
    shortDescription: "Professional development and business consulting to accelerate your growth.",
    fullDescription: "Unlock your team's potential with our comprehensive training and consulting services. From leadership development to technical skills training, we provide customized programs that drive real business results.",
    features: [
      "Leadership and management development programs",
      "Technical skills training and certification",
      "Business strategy and operations consulting",
      "Digital transformation and technology adoption",
      "Team building and communication workshops",
      "Industry-specific compliance training"
    ],
    pricing: {
      workshop: "₦150,000 per session",
      program: "₦500,000 per program",
      consulting: "₦200,000 per day"
    }
  }
};

export const LOCATIONS = [
  {
    id: "lagos-alaka",
    name: "Alaka Estate Hub (HQ)",
    address: "5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos",
    phone: "+234 7043303377",
    email: "bookings@workcentral.ng",
    features: ["Coworking", "Private Offices", "Virtual Office", "Meeting Rooms", "Training Rooms", "Anytime Mailbox Partnership"],
    operatingHours: "Monday - Friday: 8:00 AM - 6:00 PM, Saturday: 9:00 AM - 4:00 PM",
    partnerships: [
      {
        name: "Anytime Mailbox",
        url: "https://www.anytimemailbox.com/s/surulere-5-alhaji-tokan-street-alaka-estate",
        services: ["Mail forwarding", "Package handling", "Digital mail scanning"]
      }
    ]
  },
  {
    id: "lagos-ogunlana",
    name: "Ogunlana Drive Hub",
    address: "8 Ayinde Giwa Street, Off Ogunlana Drive, Surulere, Lagos",
    phone: "+234 7043303377",
    email: "bookings@workcentral.ng",
    features: ["Coworking", "Private Offices", "Virtual Office", "Meeting Rooms"],
    operatingHours: "Monday - Friday: 8:00 AM - 6:00 PM, Saturday: 9:00 AM - 4:00 PM"
  },
  {
    id: "lagos-ilupeju",
    name: "Ilupeju Hub",
    address: "9B Tinubu Road, Ilupeju, Lagos",
    phone: "+234 7043303377",
    email: "bookings@workcentral.ng",
    features: ["Coworking", "Virtual Office", "Meeting Rooms"],
    operatingHours: "Monday - Friday: 8:00 AM - 6:00 PM, Saturday: 9:00 AM - 4:00 PM"
  }
];
