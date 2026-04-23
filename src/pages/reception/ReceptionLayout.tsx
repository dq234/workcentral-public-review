
import React from 'react';
import { UnifiedLayout } from '@/layouts/UnifiedLayout';
import { Home, Users, Badge, Settings, MonitorSmartphone } from 'lucide-react';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';

interface ReceptionLayoutProps {
  children: React.ReactNode;
}

const receptionNavigation = [
  {
    title: "Live Operations",
    items: [
      {
        name: 'Live Dashboard',
        href: '/internal/reception/manage',
        icon: Home,
        description: 'Real-time reception monitoring and overview'
      },
      {
        name: 'Check-In/Out',
        href: '/internal/reception/checkin',
        icon: Users,
        description: 'Visitor registration and check-in/out'
      },
      {
        name: 'Queue Management',
        href: '/internal/reception/queue',
        icon: Users,
        description: 'Manage visitor queue and flow'
      }
    ]
  },
  {
    title: "Visitor Management",
    items: [
      {
        name: 'Active Visitors',
        href: '/internal/reception/active',
        icon: Users,
        description: 'Currently checked-in visitors'
      },
      {
        name: 'Pre-registrations',
        href: '/internal/reception/preregistrations',
        icon: Users,
        description: 'Scheduled visitor appointments'
      },
      {
        name: 'Visitor History',
        href: '/internal/reception/history',
        icon: Users,
        description: 'Past visitor records and logs'
      }
    ]
  },
  {
    title: "Operations",
    items: [
      {
        name: 'Badge Management',
        href: '/internal/reception/badges',
        icon: Badge,
        description: 'Visitor badge printing and management'
      },
      {
        name: 'Security & Compliance',
        href: '/internal/reception/security',
        icon: Settings,
        description: 'Security checks and compliance monitoring'
      },
      {
        name: 'Enhanced Operations',
        href: '/internal/reception/enhanced',
        icon: Settings,
        description: 'Advanced workflow automation'
      }
    ]
  },
  {
    title: "Analytics & Reports",
    items: [
      {
        name: 'Analytics',
        href: '/internal/reception/analytics',
        icon: Settings,
        description: 'Visitor analytics and insights'
      },
      {
        name: 'Reports',
        href: '/internal/reception/reports',
        icon: Settings,
        description: 'Detailed visitor reports'
      },
      {
        name: 'Integrations',
        href: '/internal/reception/integrations',
        icon: Settings,
        description: 'External system integrations'
      }
    ]
  },
  {
    title: "Configuration",
    items: [
      {
        name: 'Workflows',
        href: '/internal/reception/workflows',
        icon: Settings,
        description: 'Automated workflow configuration'
      },
      {
        name: 'Settings',
        href: '/internal/reception/settings',
        icon: Settings,
        description: 'Reception system settings'
      },
      {
        name: 'Kiosk Setup',
        href: '/internal/reception/kiosk-setup',
        icon: MonitorSmartphone,
        description: 'Register and manage kiosk terminals'
      }
    ]
  }
];

const ReceptionLayout: React.FC<ReceptionLayoutProps> = ({ children }) => {
  const { user } = useOptimizedAuth();
  
  return (
    <UnifiedLayout
      title="Reception"
      navigation={receptionNavigation}
      userRole={user?.user_metadata?.role}
      breadcrumbs={[
        { label: 'Internal Portal', href: '/internal' },
        { label: 'Reception' }
      ]}
      backLink={{
        label: 'Internal Portal',
        href: '/internal'
      }}
    >
      <main className="space-y-6">
        {children}
      </main>
    </UnifiedLayout>
  );
};

export default ReceptionLayout;
