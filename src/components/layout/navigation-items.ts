
export const navigationItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: "LayoutDashboard",
  },
  {
    title: "Community Feed",
    href: "/app/community",
    icon: "Users",
  },
  {
    title: "Organization",
    href: "/organization",
    icon: "Building2",
  },
  {
    title: "Modules",
    href: "/modules",
    icon: "Boxes",
  },
  {
    title: "Add-ons",
    href: "/addons",
    icon: "PuzzlePiece",
  },
  {
    title: "Office Suite",
    href: "/internal/office",
    icon: "FileText",
    children: [
      {
        title: "Dashboard",
        href: "/internal/office",
        icon: "LayoutDashboard",
      },
      {
        title: "Documents",
        href: "/internal/office/documents",
        icon: "FileText",
      },
      {
        title: "Spreadsheets",
        href: "/internal/office/spreadsheets",
        icon: "Table",
      }
    ]
  },
  {
    title: "Documents",
    href: "/documents",
    icon: "FileText",
  },
  {
    title: "Team",
    href: "/team",
    icon: "Users",
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: "BarChart2",
    isAdmin: true,
  },
  {
    title: "Billing",
    href: "/billing",
    icon: "CreditCard",
    isAdmin: true,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: "Settings",
    isAdmin: true,
  },
  {
    title: "Chat Monitor",
    href: "/chat-admin",
    icon: "MessageSquare",
    isAdmin: true,
  }
];
