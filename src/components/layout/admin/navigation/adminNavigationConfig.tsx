import {
  LayoutDashboard,
  Users,
  Settings,
  CreditCard,
  BarChart3,
  Server,
  Shield,
  Brain,
  Globe,
  Building,
  Calendar,
  Armchair,
  LucideIcon,
  BookOpen,
} from "lucide-react";

export type AdminNavigationSection = {
  title: string;
  items: AdminNavigationItem[];
};

export type AdminNavigationItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  disabled?: boolean;
  description?: string;
  badge?: string;
};

export const adminNavigationConfig: AdminNavigationSection[] = [
  {
    title: "Overview",
    items: [
      {
        title: "Dashboard",
        href: "/app/admin/dashboard",
        icon: LayoutDashboard,
        description: "Organization overview and key metrics",
      },
      {
        title: "Analytics",
        href: "/app/admin/analytics", 
        icon: BarChart3,
        description: "Detailed analytics and reporting",
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        title: "Booking Management",
        href: "/app/admin/bookings",
        icon: Calendar,
        description: "Manage all workspace and resource bookings",
      },
      {
        title: "Office Leases",
        href: "/app/admin/office-leases",
        icon: Building,
        description: "Manage leases, holds, renewals, and conflicts",
      },
      {
        title: "Coworking Inventory",
        href: "/app/admin/coworking-inventory",
        icon: Armchair,
        description: "Real-time seat availability per hub",
      },
      {
        title: "User Management",
        href: "/app/admin/users",
        icon: Users,
        description: "Manage organization members and roles",
      },
      {
        title: "Workspace Management",
        href: "/app/admin/workspaces",
        icon: Building,
        description: "Organization-level workspace creation and management",
      },
      {
        title: "Service Management",
        href: "/app/admin/services",
        icon: Server,
        description: "Configure and monitor services",
      },
      {
        title: "Billing Management",
        href: "/app/admin/billing",
        icon: CreditCard,
        description: "Organization billing and subscription management",
      },
    ],
  },
  {
    title: "Advanced Features",
    items: [
      {
        title: "LMS Admin",
        href: "/app/admin/learn",
        icon: BookOpen,
        description: "Manage courses, enrollments, and organizations",
      },
    ],
  },
  {
    title: "Configuration",
    items: [
      {
        title: "System Settings",
        href: "/app/admin/settings",
        icon: Settings,
        description: "Organization settings and preferences",
      },
    ],
  },
];