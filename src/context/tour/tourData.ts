
export type TourStep = {
  id: string;
  title: string;
  description: string;
  targetElementId: string;
  position?: 'top' | 'right' | 'bottom' | 'left';
  highlight?: boolean;
  order: number;
};

export type TourSet = {
  id: string;
  name: string;
  steps: TourStep[];
};

export const defaultTours: TourSet[] = [
  {
    id: 'dashboard-tour',
    name: 'Dashboard Tour',
    steps: [
      {
        id: 'dashboard-overview',
        title: 'Dashboard Overview',
        description: 'Welcome to your dashboard! This is where you can manage all your services and access important information.',
        targetElementId: 'dashboard-container',
        position: 'bottom',
        highlight: true,
        order: 0,
      },
      {
        id: 'services-navigation',
        title: 'Services Navigation',
        description: 'Use this menu to navigate between different services and tools available to you.',
        targetElementId: 'services-navigation',
        position: 'right',
        highlight: true,
        order: 1,
      },
      {
        id: 'quick-actions',
        title: 'Quick Actions',
        description: 'Access frequently used features and actions directly from here.',
        targetElementId: 'quick-actions',
        position: 'bottom',
        highlight: true,
        order: 2,
      }
    ],
  },
  {
    id: 'workspace-tour',
    name: 'Workspace Tour',
    steps: [
      {
        id: 'workspace-overview',
        title: 'Workspace Overview',
        description: 'Your workspace is where you collaborate with your team and manage your projects.',
        targetElementId: 'workspace-container',
        position: 'bottom',
        highlight: true,
        order: 0,
      },
      {
        id: 'team-members',
        title: 'Team Members',
        description: 'Invite and manage your team members from this section.',
        targetElementId: 'team-members-section',
        position: 'right',
        highlight: true,
        order: 1,
      },
      {
        id: 'workspace-settings',
        title: 'Workspace Settings',
        description: 'Configure your workspace settings including preferences and integrations.',
        targetElementId: 'workspace-settings',
        position: 'left',
        highlight: true,
        order: 2,
      }
    ],
  }
];
