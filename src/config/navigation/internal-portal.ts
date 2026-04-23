import { 
  BarChart3, 
  Bell,
  Home,
  Brain,
  Users,
  FolderKanban,
  GraduationCap,
  Target,
  Building2,
  DollarSign,
  Scale,
  MessageSquare,
  Zap,
  UserCheck,
  Briefcase,
  TrendingUp,
  FileText,
  Mail,
  UserPlus,
  Building,
  UserCircle,
  Headphones,
  ShoppingCart,
  DoorOpen,
  UserCog,
  UsersRound,
  MessagesSquare,
  CalendarDays,
  History,
  AlertTriangle,
  Wallet,
  Receipt,
  FileBarChart,
  Banknote,
  UserSquare2,
  Award,
  Umbrella,
  Ticket,
  MessageCircle,
  BookOpen,
  FolderOpen,
  Archive,
  Layers,
  Package,
  CreditCard,
  PieChart,
  ClipboardList,
  HandCoins,
  Clock,
  Shield,
  Sparkles,
  PenLine,
  LogOut,
  Settings,
  Presentation,
  FileSpreadsheet,
  Video,
  Globe,
  HardDrive,
} from 'lucide-react';
import { NavGroup } from '@/components/navigation/UnifiedSidebar';
import { HUB_OPS_ROUTES } from './hub-operations-routes';

export const internalPortalNavigation: NavGroup[] = [
  {
    title: "Overview & Analytics",
    items: [
      {
        name: 'Overview',
        href: '/internal',
        icon: Home,
        roles: ['super_admin', 'admin', 'manager'],
        description: 'Dashboard and analytics',
        children: [
          {
            name: 'Dashboard',
            href: '/internal',
            icon: Home,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'Main dashboard overview'
          },
          {
            name: 'System Monitoring',
            href: '/internal/monitoring',
            icon: BarChart3,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'System health and performance'
          },
          {
            name: 'Business Intelligence',
            href: '/internal/bi',
            icon: Sparkles,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'BI dashboards and deep analytics'
          },
          {
            name: 'Revenue Analytics',
            href: '/internal/analytics',
            icon: TrendingUp,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'Revenue tracking and analysis'
          },
          {
            name: 'Insights Hub',
            href: '/internal/insights-hub',
            icon: PieChart,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'Advanced analytics and insights'
          }
        ]
      }
    ]
  },
  {
    title: "Customer Operations",
    items: [
      {
        name: 'Tenant Operations',
        href: '/internal/tenant-operations',
        icon: Building,
        roles: ['super_admin', 'executive_team', 'operations_team', 'finance_team', 'sales_team'],
        description: 'Cross-tenant view of all client organizations',
      },
      {
        name: 'CRM',
        href: '/internal/crm',
        icon: UserCircle,
        roles: ['super_admin', 'admin', 'manager', 'sales_team', 'support_team'],
        description: 'Customer relationship management',
        children: [
          {
            name: 'Dashboard',
            href: '/internal/crm',
            icon: UserCircle,
            roles: ['super_admin', 'admin', 'manager', 'sales_team', 'support_team'],
            description: 'CRM overview'
          },
          {
            name: 'Client Management',
            href: '/internal/client-management',
            icon: Users,
            roles: ['super_admin', 'admin', 'manager', 'sales_team'],
            description: 'Client accounts and relationships'
          },
          {
            name: 'Customer Support',
            href: '/internal/support',
            icon: Headphones,
            roles: ['super_admin', 'admin', 'support_team'],
            description: 'Support ticket management',
            children: [
              {
                name: 'Support Dashboard',
                href: '/internal/support',
                icon: Headphones,
                roles: ['super_admin', 'admin', 'support_team'],
                description: 'Support overview and metrics'
              },
              {
                name: 'Ticket Management',
                href: '/internal/support',
                icon: Ticket,
                roles: ['super_admin', 'admin', 'support_team'],
                description: 'Manage support tickets'
              },
              {
                name: 'Knowledge Base',
                href: '/internal/support',
                icon: BookOpen,
                roles: ['super_admin', 'admin', 'support_team'],
                description: 'Articles and documentation'
              },
              {
                name: 'Live Chat',
                href: '/internal/support',
                icon: MessageCircle,
                roles: ['super_admin', 'admin', 'support_team'],
                description: 'Real-time customer chat'
              }
            ]
          },
          {
            name: 'Feedback',
            href: '/internal/feedback-management',
            icon: MessageSquare,
            roles: ['super_admin', 'admin', 'manager', 'support_team'],
            description: 'Customer feedback tracking'
          },
          {
            name: 'Feedback Tools',
            href: '/internal/feedback-tools',
            icon: PenLine,
            roles: ['super_admin', 'admin', 'manager', 'marketing_team'],
            description: 'QR codes, URLs & feedback marketing'
          },
          {
            name: 'Customer Migration',
            href: '/internal/customer-migration',
            icon: UserPlus,
            roles: ['super_admin', 'admin'],
            description: 'Migrate customers to SaaS'
          }
        ]
      },
      {
        name: 'VO Onboarding',
        href: '/internal/virtual-office/onboarding',
        icon: Shield,
        roles: ['super_admin', 'admin', 'operations_team'],
        description: 'Review and approve Virtual Office customer onboarding',
      }
    ]
  },
  {
    title: "Hub Operations",
    items: [
      {
        name: 'Hub Operations',
        href: HUB_OPS_ROUTES.DASHBOARD,
        icon: Building2,
        roles: ['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'executive'],
        description: 'Daily hub operations logs and analytics',
        children: [
          {
            name: 'Dashboard',
            href: HUB_OPS_ROUTES.DASHBOARD,
            icon: Building2,
            roles: ['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'executive'],
            description: 'Hub operations overview'
          },
          {
            name: 'Hub Live Control',
            href: HUB_OPS_ROUTES.TODAY,
            icon: Zap,
            roles: ['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'executive'],
            description: 'Real-time event logging and daily summary'
          },
          {
            name: 'History',
            href: HUB_OPS_ROUTES.HISTORY,
            icon: History,
            roles: ['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'executive'],
            description: 'View past operations logs'
          },
          {
            name: 'Analytics',
            href: HUB_OPS_ROUTES.ANALYTICS,
            icon: BarChart3,
            roles: ['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'executive'],
            description: 'Operations insights and metrics'
          },
          {
            name: 'Anomalies',
            href: HUB_OPS_ROUTES.ANOMALIES,
            icon: AlertTriangle,
            roles: ['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'executive'],
            description: 'Track and resolve anomalies'
          },
          {
            name: 'Insights & Reports',
            href: HUB_OPS_ROUTES.INSIGHTS,
            icon: TrendingUp,
            roles: ['super_admin', 'admin', 'manager', 'operations_team', 'executive'],
            description: 'Automated insights and recommendations'
          },
          {
            name: 'Bookings',
            href: HUB_OPS_ROUTES.BOOKINGS,
            icon: CalendarDays,
            roles: ['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'executive'],
            description: 'Manage resource bookings'
          },
          {
            name: 'Reception & Visitors',
            href: HUB_OPS_ROUTES.RECEPTION,
            icon: DoorOpen,
            roles: ['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'executive', 'support_team', 'reception_team'],
            description: 'Visitor management and reception'
          }
        ]
      }
    ]
  },
  {
    title: "Sales & Finance",
    items: [
      {
        name: 'Sales',
        href: '/internal/sales',
        icon: ShoppingCart,
        roles: ['super_admin', 'admin', 'sales_team'],
        description: 'Sales management and tracking',
        children: [
          {
            name: 'Dashboard',
            href: '/internal/sales',
            icon: ShoppingCart,
            roles: ['super_admin', 'admin', 'sales_team'],
            description: 'Sales overview and KPIs'
          },
          {
            name: 'Pipeline',
            href: '/internal/sales/pipeline',
            icon: TrendingUp,
            roles: ['super_admin', 'admin', 'sales_team'],
            description: 'Deal pipeline management'
          },
          {
            name: 'Invoices',
            href: '/internal/sales/invoices',
            icon: Receipt,
            roles: ['super_admin', 'admin', 'sales_team'],
            description: 'Invoice tracking and management'
          },
          {
            name: 'Inventory',
            href: '/internal/sales/inventory',
            icon: Package,
            roles: ['super_admin', 'admin', 'sales_team'],
            description: 'Product and inventory management'
          },
          {
            name: 'Enquiry Reply',
            href: '/internal/enquiry-reply',
            icon: MessageSquare,
            roles: ['super_admin', 'admin', 'manager', 'sales_team', 'operations_team'],
            description: 'Generate professional replies to client enquiries'
          }
        ]
      },
      {
        name: 'Finance',
        href: '/internal/finance',
        icon: DollarSign,
        roles: ['super_admin', 'admin', 'finance_team'],
        description: 'Financial management and accounting',
        children: [
          {
            name: 'Dashboard',
            href: '/internal/finance',
            icon: DollarSign,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Finance overview'
          },
          {
            name: 'Expense Tracking',
            href: '/internal/finance/expenses',
            icon: HandCoins,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Track and manage expenses'
          },
          {
            name: 'Payments',
            href: '/internal/finance/payments',
            icon: CreditCard,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Payment processing and history'
          },
          {
            name: 'Reports',
            href: '/internal/finance/reports',
            icon: PieChart,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Financial reports and analytics'
          },
          {
            name: 'Budgets',
            href: '/internal/finance/budgets',
            icon: ClipboardList,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Budget planning and tracking'
          },
          {
            name: 'Tax & Compliance',
            href: '/internal/finance/tax-policies',
            icon: Shield,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Manage tax rates and exemptions'
          },
          {
            name: 'Credit Notes',
            href: '/internal/finance/credit-notes',
            icon: Receipt,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Issue and manage credit notes'
          },
          {
            name: 'Quotes',
            href: '/internal/finance/quotes',
            icon: FileText,
            roles: ['super_admin', 'admin', 'finance_team', 'sales_team'],
            description: 'Quote management and conversion'
          },
          {
            name: 'Notification Config',
            href: '/internal/finance/notifications',
            icon: Bell,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Configure event notification channels'
          },
          {
            name: 'Vendors',
            href: '/internal/finance/vendors',
            icon: Building2,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Manage suppliers and service providers'
          },
          {
            name: 'Bills',
            href: '/internal/finance/bills',
            icon: Receipt,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Track vendor bills and accounts payable'
          },
          {
            name: 'Items Catalog',
            href: '/internal/finance/items',
            icon: Package,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Products and services catalog'
          },
          {
            name: 'Purchase Orders',
            href: '/internal/finance/purchase-orders',
            icon: ShoppingCart,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Manage purchase orders to vendors'
          },
          {
            name: 'Sales Orders',
            href: '/internal/finance/sales-orders',
            icon: FileText,
            roles: ['super_admin', 'admin', 'finance_team', 'sales_team'],
            description: 'Track customer sales orders'
          },
          {
            name: 'Payments Made',
            href: '/internal/finance/payments-made',
            icon: Banknote,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Outgoing vendor payments'
          },
          {
            name: 'Payments Received',
            href: '/internal/finance/payments-received',
            icon: Wallet,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Incoming customer payments'
          },
          {
            name: 'Manual Journals',
            href: '/internal/finance/journals',
            icon: BookOpen,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Create journal entries'
          },
          {
            name: 'Retainer Invoices',
            href: '/internal/finance/retainers',
            icon: FileText,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Advance payments and retainers'
          },
          {
            name: 'Sales Receipts',
            href: '/internal/finance/sales-receipts',
            icon: Receipt,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Direct sales payment records'
          },
          {
            name: 'Vendor Credits',
            href: '/internal/finance/vendor-credits',
            icon: CreditCard,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Credits owed by vendors'
          },
          {
            name: 'Bank Reconciliation',
            href: '/internal/finance/reconciliation',
            icon: Scale,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Match bank transactions'
          },
          {
            name: 'Sales Returns',
            href: '/internal/finance/sales-returns',
            icon: Archive,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Process customer returns and refunds'
          },
          {
            name: 'Purchase Receives',
            href: '/internal/finance/purchase-receives',
            icon: Package,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Track goods received against POs'
          },
          {
            name: 'Payment Links',
            href: '/internal/finance/payment-links',
            icon: CreditCard,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Manage payment URLs'
          },
          {
            name: 'Documents',
            href: '/internal/finance/documents',
            icon: FolderOpen,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Finance document management'
          },
          {
            name: 'Subscriptions',
            href: '/internal/finance/subscriptions',
            icon: CreditCard,
            roles: ['super_admin', 'admin', 'finance_team'],
            description: 'Manage all subscriptions'
          }
        ]
      }
    ]
  },
  {
    title: "Marketing & Communications",
    items: [
      {
        name: 'Marketing',
        href: '/internal/marketing',
        icon: Mail,
        roles: ['super_admin', 'admin', 'marketing_team'],
        description: 'Marketing operations hub',
        children: [
          {
            name: 'Dashboard',
            href: '/internal/marketing',
            icon: Mail,
            roles: ['super_admin', 'admin', 'marketing_team'],
            description: 'Marketing overview'
          },
          {
            name: 'Campaigns',
            href: '/internal/marketing/campaigns',
            icon: Zap,
            roles: ['super_admin', 'admin', 'marketing_team'],
            description: 'Campaign management'
          },
          {
            name: 'Email & Comms',
            href: '/internal/marketing/email',
            icon: MessageCircle,
            roles: ['super_admin', 'admin', 'marketing_team'],
            description: 'Email and communications'
          },
          {
            name: 'Blog CMS',
            href: '/internal/blog',
            icon: BookOpen,
            roles: ['super_admin', 'admin', 'marketing_team'],
            description: 'Blog content management'
          },
          {
            name: 'Analytics',
            href: '/internal/marketing/analytics',
            icon: BarChart3,
            roles: ['super_admin', 'admin', 'marketing_team'],
            description: 'Marketing analytics and ROI'
          }
        ]
      }
    ]
  },
  {
    title: "People & Culture",
    items: [
      {
        name: 'HR & People',
        href: '/internal/hr',
        icon: UserCheck,
        roles: ['super_admin', 'admin', 'hr_team'],
        description: 'Human resources management',
        children: [
          {
            name: 'HR Home',
            href: '/internal/hr',
            icon: UserCheck,
            roles: ['super_admin', 'admin', 'hr_team'],
            description: 'People & Culture dashboard'
          },
          {
            name: 'Employee Directory',
            href: '/internal/hr/employees',
            icon: Users,
            roles: ['super_admin', 'admin', 'hr_team'],
            description: 'Browse and manage employees'
          },
          {
            name: 'Attendance',
            href: '/internal/hr/attendance',
            icon: Clock,
            roles: ['super_admin', 'admin', 'hr_team'],
            description: 'Attendance tracking'
          },
          {
            name: 'Leave Management',
            href: '/internal/hr/leave',
            icon: CalendarDays,
            roles: ['super_admin', 'admin', 'hr_team'],
            description: 'Leave requests and policies'
          },
          {
            name: 'Leave Approvals',
            href: '/internal/hr/leave-approvals',
            icon: UserSquare2,
            roles: ['super_admin', 'admin', 'hr_team', 'manager'],
            description: 'Approve or reject leave requests'
          },
          {
            name: 'Approvals Hub',
            href: '/internal/hr/approvals',
            icon: ClipboardList,
            roles: ['super_admin', 'admin', 'hr_team', 'manager'],
            description: 'All pending approvals in one place'
          },
          {
            name: 'Performance Reviews',
            href: '/internal/hr/performance',
            icon: Award,
            roles: ['super_admin', 'admin', 'hr_team', 'manager'],
            description: '360° performance reviews'
          },
          {
            name: 'Goals & OKRs',
            href: '/internal/hr/goals',
            icon: Target,
            roles: ['super_admin', 'admin', 'hr_team', 'manager'],
            description: 'Goal management and tracking'
          },
          {
            name: 'Training & Development',
            href: '/internal/hr/training',
            icon: GraduationCap,
            roles: ['super_admin', 'admin', 'hr_team'],
            description: 'Employee training programs'
          },
          {
            name: 'Benefits',
            href: '/internal/hr/benefits',
            icon: Umbrella,
            roles: ['super_admin', 'admin', 'hr_team', 'finance_team'],
            description: 'Benefits administration'
          },
          {
            name: 'HR Cases',
            href: '/internal/hr/cases',
            icon: Ticket,
            roles: ['super_admin', 'admin', 'hr_team', 'manager'],
            description: 'HR help desk and case management'
          },
          {
            name: 'Documents & Policies',
            href: '/internal/hr/documents',
            icon: FolderOpen,
            roles: ['super_admin', 'admin', 'hr_team'],
            description: 'Policy documents and files'
          },
          {
            name: 'Payroll',
            href: '/internal/hr/payroll',
            icon: Banknote,
            roles: ['super_admin', 'admin', 'hr_team', 'finance_team'],
            description: 'Payroll processing and management'
          },
          {
            name: 'Org Chart',
            href: '/internal/hr/org-chart',
            icon: Layers,
            roles: ['super_admin', 'admin', 'hr_team'],
            description: 'Organization structure'
          },
          {
            name: 'Onboarding',
            href: '/internal/hr/onboarding',
            icon: UserPlus,
            roles: ['super_admin', 'admin', 'hr_team'],
            description: 'Employee onboarding workflows'
          },
          {
            name: 'Offboarding',
            href: '/internal/hr/offboarding',
            icon: LogOut,
            roles: ['super_admin', 'admin', 'hr_team'],
            description: 'Employee offboarding process'
          },
          {
            name: 'Shift Scheduling',
            href: '/internal/hr/shifts',
            icon: Clock,
            roles: ['super_admin', 'admin', 'hr_team', 'manager'],
            description: 'Manage employee shifts and rotations'
          },
          {
            name: 'Competency Matrix',
            href: '/internal/hr/competencies',
            icon: Award,
            roles: ['super_admin', 'admin', 'hr_team', 'manager'],
            description: 'Skill tracking and gap analysis'
          },
          {
            name: 'Analytics',
            href: '/internal/hr/analytics',
            icon: TrendingUp,
            roles: ['super_admin', 'admin', 'hr_team'],
            description: 'HR analytics and insights'
          }
        ]
      },
      {
        name: 'Recruitment',
        href: '/internal/recruitment',
        icon: Briefcase,
        roles: ['super_admin', 'admin', 'hr_team', 'recruiter'],
        description: 'Recruitment and talent acquisition',
        children: [
          {
            name: 'ATS Dashboard',
            href: '/internal/recruitment',
            icon: Briefcase,
            roles: ['super_admin', 'admin', 'hr_team', 'recruiter'],
            description: 'Applicant tracking system'
          },
          {
            name: 'Placement Engine',
            href: '/internal/placement',
            icon: Target,
            roles: ['super_admin', 'admin', 'hr_team', 'recruiter'],
            description: 'Cohort management and placement analytics'
          },
          {
            name: 'Staff Onboarding',
            href: '/internal/staff-onboarding',
            icon: UserPlus,
            roles: ['super_admin', 'admin', 'hr_team'],
            description: 'Staff invitation and onboarding'
          },
          {
            name: 'Teams',
            href: '/internal/teams',
            icon: UsersRound,
            roles: ['super_admin', 'admin'],
            description: 'Team structure management'
          }
        ]
      }
    ]
  },
  {
    title: "Workplace & Productivity",
    items: [
      {
        name: 'Office Suite',
        href: '/internal/office',
        icon: FileText,
        roles: ['super_admin', 'admin', 'manager', 'member', 'staff'],
        description: 'Documents, spreadsheets, and presentations',
        children: [
          {
            name: 'Office Home',
            href: '/internal/office',
            icon: FileText,
            roles: ['super_admin', 'admin', 'manager', 'member', 'staff'],
            description: 'Office Suite dashboard'
          },
          {
            name: 'Documents',
            href: '/internal/office/documents',
            icon: FileText,
            roles: ['super_admin', 'admin', 'manager', 'member', 'staff'],
            description: 'Create and edit documents'
          },
          {
            name: 'Spreadsheets',
            href: '/internal/office/spreadsheets',
            icon: FileSpreadsheet,
            roles: ['super_admin', 'admin', 'manager', 'member', 'staff'],
            description: 'Create and edit spreadsheets'
          },
          {
            name: 'Presentations',
            href: '/internal/office/presentations',
            icon: Presentation,
            roles: ['super_admin', 'admin', 'manager', 'member', 'staff'],
            description: 'Create slide presentations'
          },
        ]
      },
      {
        name: 'Company Connect',
        href: '/internal/connect',
        icon: Globe,
        roles: ['super_admin', 'admin', 'manager', 'member', 'staff'],
        description: 'Company intranet and announcements',
      },
    ]
  },
  {
    title: "Projects",
    items: [
      {
        name: 'Projects',
        href: '/internal/projects',
        icon: FolderKanban,
        roles: ['super_admin', 'admin', 'manager'],
        description: 'Project management hub',
        children: [
          {
            name: 'Dashboard',
            href: '/internal/projects',
            icon: FolderKanban,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'Projects overview'
          },
          {
            name: 'Collaboration',
            href: '/internal/collaboration',
            icon: MessagesSquare,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'Team collaboration tools'
          },
          {
            name: 'Collab Admin',
            href: '/internal/collaboration/admin',
            icon: Settings,
            roles: ['super_admin', 'admin'],
            description: 'Collaboration settings and admin'
          }
        ]
      }
    ]
  },
  {
    title: "Intelligence & Automation",
    items: [
      {
        name: 'AI & Automation',
        href: '/internal/ai-operations',
        icon: Brain,
        roles: ['super_admin', 'admin', 'manager'],
        description: 'AI and automation hub',
        children: [
          {
            name: 'AI Operations',
            href: '/internal/ai-operations',
            icon: Brain,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'AI system management'
          },
          {
            name: 'WhatsApp Assistant',
            href: '/internal/ai-whatsapp-assistant',
            icon: MessageSquare,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'AI-powered WhatsApp service'
          },
          {
            name: 'Workflows',
            href: '/internal/workflows',
            icon: Zap,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'Automated workflow management'
          }
        ]
      }
    ]
  },
  {
    title: "Executive & Legal",
    items: [
      {
        name: 'Executive',
        href: '/internal/executive',
        icon: Award,
        roles: ['super_admin', 'executive_team', 'executive'],
        description: 'Executive dashboard and strategic overview',
      },
      {
        name: 'Legal & Compliance',
        href: '/internal/legal',
        icon: Scale,
        roles: ['super_admin', 'admin', 'legal_team'],
        description: 'Legal operations and compliance management',
      },
    ]
  },
  {
    title: "Governance",
    items: [
      {
        name: 'Governance',
        href: '/internal/users',
        icon: UserCog,
        roles: ['super_admin', 'admin'],
        description: 'User and workspace management',
        children: [
          {
            name: 'User Management',
            href: '/internal/users',
            icon: UserCog,
            roles: ['super_admin', 'admin'],
            description: 'System user management'
          },
          {
            name: 'Workspace Management',
            href: '/internal/workspaces',
            icon: Building,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'Manage workspaces and locations'
          }
        ]
      }
    ]
  },
  {
    title: "Accountability",
    items: [
      {
        name: 'Scorecards',
        href: '/internal/scorecards',
        icon: ClipboardList,
        roles: ['super_admin', 'admin', 'manager', 'executive', 'operations_team', 'hr_team', 'finance_team', 'sales_team'],
        description: 'Weekly accountability scorecards',
        children: [
          {
            name: 'Dashboard',
            href: '/internal/scorecards',
            icon: ClipboardList,
            roles: ['super_admin', 'admin', 'manager', 'executive', 'operations_team'],
            description: 'Scorecard overview and compliance'
          },
          {
            name: 'Templates',
            href: '/internal/scorecards/templates',
            icon: FileText,
            roles: ['super_admin', 'admin', 'manager'],
            description: 'Define KPI templates'
          },
          {
            name: 'Action Items',
            href: '/internal/scorecards/action-items',
            icon: ClipboardList,
            roles: ['super_admin', 'admin', 'manager', 'executive', 'operations_team'],
            description: 'Track follow-ups and blockers'
          }
        ]
      }
    ]
  },
  {
    title: "Learning & Training",
    items: [
      {
        name: 'Learning',
        href: '/internal/lms',
        icon: GraduationCap,
        roles: ['super_admin', 'admin', 'instructor', 'training_admin'],
        description: 'Learning management system',
        children: [
          {
            name: 'LMS Dashboard',
            href: '/internal/lms',
            icon: GraduationCap,
            roles: ['super_admin', 'admin', 'instructor', 'training_admin'],
            description: 'Learning management overview'
          }
        ]
      }
    ]
  },
  // P0-2: Removed duplicate Executive Dashboard - /insights already accessible via Business Intelligence above
];