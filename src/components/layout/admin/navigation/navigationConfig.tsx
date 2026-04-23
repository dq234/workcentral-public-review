import {
  LayoutDashboard,
  Settings,
  Users,
  Calendar,
  Mail,
  FileText,
  ListChecks,
  ShoppingCart,
  ChartLine,
  MessageSquare,
  Bell,
  HelpCircle,
  Lock,
  UserPlus,
  Book,
  Briefcase,
  LucideIcon,
} from "lucide-react";

export type NavigationSection = {
  title: string;
  items: NavigationItem[];
};

export type NavigationItem = {
  title: string;
  href: string;
  icon: LucideIcon | string;
  disabled?: boolean;
  external?: boolean;
  description?: string;
  badge?: string;
};

export const navigationConfig: NavigationSection[] = [
  {
    title: "Dashboard",
    items: [
      {
        title: "Overview",
        href: "/app",
        icon: LayoutDashboard,
        description: "See all your active tasks, services, and information.",
      },
    ],
  },
  {
    title: "Services",
    items: [
      {
        title: "Virtual Office",
        href: "/app/services/virtual-office",
        icon: Briefcase,
        description: "Establish a professional business presence.",
      },
      {
        title: "Digital Tools",
        href: "/app/services/digital-tools",
        icon: Settings,
        description: "Access essential digital tools for your business.",
      },
      {
        title: "Recruitment",
        href: "/app/services/recruitment",
        icon: UserPlus,
        description: "Find the right talent to grow your team.",
      },
      {
        title: "Training & Courses",
        href: "/app/services/training",
        icon: Book,
        description: "Upskill your team with our training programs.",
      },
    ],
  },
  {
    title: "CRM & Sales",
    items: [
      {
        title: "Contacts",
        href: "/app/crm/contacts",
        icon: Users,
        description: "Manage your customer relationships effectively.",
      },
      {
        title: "Deals",
        href: "/app/crm/deals",
        icon: ShoppingCart,
        description: "Track your sales pipeline and close more deals.",
      },
      {
        title: "Tasks",
        href: "/app/crm/tasks",
        icon: ListChecks,
        description: "Stay organized with task management.",
      },
      {
        title: "Calendar",
        href: "/app/crm/calendar",
        icon: Calendar,
        description: "Schedule meetings and appointments.",
      },
    ],
  },
  {
    title: "Marketing",
    items: [
      {
        title: "Email Marketing",
        href: "/app/tools/marketing/email",
        icon: Mail,
        description: "Create and send email campaigns.",
      },
      {
        title: "Content Generation",
        href: "/app/tools/marketing/content",
        icon: FileText,
        description: "Generate engaging content for your audience.",
      },
      {
        title: "Analytics",
        href: "/app/tools/marketing/analytics",
        icon: ChartLine,
        description: "Track your marketing performance.",
      },
    ],
  },
  {
    title: "Analytics & Insights",
    items: [
      {
        title: "Advanced Analytics",
        href: "/app/analytics",
        icon: "chart-line"
      },
      {
        title: "Chat Analytics",
        href: "/app/analytics/chat",
        icon: "message-square",
        badge: "New"
      },
    ]
  },
  {
    title: "Settings",
    items: [
      {
        title: "Account",
        href: "/app/settings/account",
        icon: Users,
        description: "Manage your account settings.",
      },
      {
        title: "Notifications",
        href: "/app/settings/notifications",
        icon: Bell,
        description: "Configure your notification preferences.",
      },
      {
        title: "Security",
        href: "/app/settings/security",
        icon: Lock,
        description: "Update your password and security settings.",
      },
      {
        title: "Help & Support",
        href: "/app/settings/help",
        icon: HelpCircle,
        description: "Get help and support.",
      },
    ],
  },
];
