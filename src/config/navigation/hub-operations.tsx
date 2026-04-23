import { CalendarDays, History, BarChart3, Upload, AlertTriangle, CalendarCheck, Zap, FileText, Send, Bell, Settings } from 'lucide-react';
import { HUB_OPS_ROUTES } from './hub-operations-routes';

interface NavigationItem {
  title: string;
  href: string;
  icon: any;
  description: string;
  featureKey?: string; // Phase 3C: feature gate key
}

export const hubOperationsNavigation: NavigationItem[] = [
  {
    title: 'Hub Live Control',
    href: HUB_OPS_ROUTES.TODAY,
    icon: Zap,
    description: 'Real-time event logging and daily summary',
  },
  {
    title: 'History',
    href: HUB_OPS_ROUTES.HISTORY,
    icon: History,
    description: 'View past logs',
  },
  {
    title: 'Analytics',
    href: HUB_OPS_ROUTES.ANALYTICS,
    icon: BarChart3,
    description: 'Dashboards and insights',
  },
  {
    title: 'Anomalies',
    href: HUB_OPS_ROUTES.ANOMALIES,
    icon: AlertTriangle,
    description: 'Track and resolve anomalies',
  },
  {
    title: 'Bookings',
    href: HUB_OPS_ROUTES.BOOKINGS,
    icon: CalendarCheck,
    description: 'Manage resource bookings',
  },
  {
    title: 'Bulk Upload',
    href: HUB_OPS_ROUTES.BULK_UPLOAD,
    icon: Upload,
    description: 'Import historical data',
  },
  {
    title: 'Insights & Reports',
    href: HUB_OPS_ROUTES.INSIGHTS,
    icon: FileText,
    description: 'Intelligence dashboards',
    featureKey: 'hub_ops_insights_enabled',
  },
  {
    title: 'Executive Brief',
    href: HUB_OPS_ROUTES.EXECUTIVE_BRIEF,
    icon: FileText,
    description: 'Daily intelligence summary',
    featureKey: 'hub_ops_exec_brief_enabled',
  },
  {
    title: 'Delivery',
    href: HUB_OPS_ROUTES.DELIVERY,
    icon: Send,
    description: 'Brief delivery orchestration',
    featureKey: 'hub_ops_delivery_enabled',
  },
  {
    title: 'Escalations',
    href: HUB_OPS_ROUTES.ESCALATIONS,
    icon: Bell,
    description: 'Alert rules and dispatch',
    featureKey: 'hub_ops_escalations_enabled',
  },
  {
    title: 'Product Settings',
    href: `${HUB_OPS_ROUTES.DASHBOARD}/product`,
    icon: Settings,
    description: 'Feature flags and branding',
  },
];
