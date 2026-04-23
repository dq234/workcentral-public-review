
export type SiteConfig = {
  name: string;
  description: string;
  url: string;
  ogImage: string;
  links: {
    twitter: string;
    github: string;
    linkedin: string;
    facebook: string;
    instagram: string;
  };
  navigation: {
    main: Array<{ title: string; href: string; description?: string }>;
    auth: Array<{ title: string; href: string }>;
    dashboard: Array<{ title: string; href: string; icon?: string }>;
    footer: {
      solutions: Array<{ title: string; href: string }>;
      company: Array<{ title: string; href: string }>;
      legal: Array<{ title: string; href: string }>;
    };
  };
  contact: {
    email: string;
    phone: string;
    address: string;
  };
  features: Array<{
    title: string;
    description: string;
    icon?: string;
  }>;
  company: {
    foundedYear: number;
    mission: string;
    vision: string;
  };
};

export const siteConfig: SiteConfig = {
  name: "WorkCentral",
  description: "Comprehensive business services and workspace solutions",
  url: "https://workcentral.io",
  ogImage: "/og-image.png",
  links: {
    twitter: "https://twitter.com/workcentral_io",
    github: "https://github.com/workcentral",
    linkedin: "https://linkedin.com/company/workcentral-io",
    facebook: "https://facebook.com/workcentral",
    instagram: "https://instagram.com/workcentral_io"
  },
  navigation: {
    main: [
      { 
        title: "Home", 
        href: "/",
        description: "Return to the homepage"
      },
      { 
        title: "Services", 
        href: "/services",
        description: "Explore our comprehensive business services"
      },
      { 
        title: "Workspaces", 
        href: "/workspace-booking",
        description: "Book our premium workspaces"
      },
      { 
        title: "Digital Tools", 
        href: "/digital-tools",
        description: "Discover our business productivity tools"
      },
      { 
        title: "About", 
        href: "/about",
        description: "Learn about our company"
      },
      { 
        title: "Contact", 
        href: "/contact",
        description: "Get in touch with us"
      }
    ],
    auth: [
      { title: "Sign In", href: "/auth" },
      { title: "Sign Up", href: "/auth/register" },
      { title: "Reset Password", href: "/reset-password" }
    ],
    dashboard: [
      { title: "Dashboard", href: "/app/customer-dashboard", icon: "LayoutDashboard" },
      { title: "Profile", href: "/app/profile", icon: "User" },
      { title: "Workspaces", href: "/app/workspaces", icon: "Building" },
      { title: "Digital Tools", href: "/app/tools", icon: "Laptop" },
      { title: "Business Setup", href: "/app/business-setup", icon: "Briefcase" },
      { title: "Settings", href: "/app/settings", icon: "Settings" }
    ],
    footer: {
      solutions: [
        { title: "Business Registration", href: "/services/business-registration" },
        { title: "Virtual Office", href: "/services/virtual-office" },
        { title: "Coworking Space", href: "/workspace-booking/coworking" },
        { title: "Meeting Rooms", href: "/workspace-booking/meeting-rooms" },
        { title: "Business Tools", href: "/digital-tools" }
      ],
      company: [
        { title: "About Us", href: "/about" },
        { title: "Corporate Profile", href: "/corporate-profile" },
        { title: "Careers", href: "/careers" },
        { title: "Blog", href: "/blog" },
        { title: "Press", href: "/press" },
        { title: "Partners", href: "/partners" }
      ],
      legal: [
        { title: "Privacy Policy", href: "/privacy-policy" },
        { title: "Terms of Service", href: "/terms-of-service" },
        { title: "Cookie Policy", href: "/cookie-policy" },
        { title: "Accessibility", href: "/accessibility" }
      ]
    }
  },
  contact: {
    email: "bookings@workcentral.ng",
    phone: "+234 2018880236",
    address: "5 Alhaji Tokan St, Alaka Estate, Surulere, Lagos, Nigeria"
  },
  features: [
    {
      title: "Instant Business Setup",
      description: "Register your business in minutes with our streamlined process.",
      icon: "Rocket"
    },
    {
      title: "Professional Workspaces",
      description: "Access premium office spaces, meeting rooms, and coworking areas.",
      icon: "Building"
    },
    {
      title: "Digital Business Tools",
      description: "Comprehensive suite of tools to manage and grow your business.",
      icon: "Tool"
    },
    {
      title: "Virtual Office Services",
      description: "Professional business address and mail handling services.",
      icon: "Mailbox"
    }
  ],
  company: {
    foundedYear: 2015,
    mission: "To simplify business operations and provide entrepreneurs with the tools and spaces they need to succeed.",
    vision: "Creating a world where starting and running a business is accessible to everyone, everywhere."
  }
};
