import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { GraduationCap, Megaphone, FolderKanban, LineChart, ShieldCheck, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { trackEvent } from '@/lib/analytics';
import { useWorkspace } from '@/hooks/useWorkspace';

const navItems = [
  { label: 'LMS HQ', to: '/hq/lms', icon: GraduationCap },
  { label: 'Marketing HQ', to: '/hq/marketing', icon: Megaphone },
  { label: 'Projects', to: '/hq/projects', icon: FolderKanban },
];

const overlayItems = [
  { label: 'Insights', to: '/insights', icon: LineChart },
  { label: 'Compliance', to: '/compliance', icon: ShieldCheck },
  { label: 'People', to: '/internal/hr', icon: Users },
];

export const AppSidebar: React.FC = () => {
  const location = useLocation();
  const { activeWorkspace } = useWorkspace();
  const isActive = (path: string) => location.pathname.startsWith(path);

  const linkCls = ({ isActive: active }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-2 px-3 py-2 rounded-md transition-colors',
      'hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-primary',
      active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
    );

  return (
    <aside className="hidden md:flex md:w-64 flex-col border-r bg-card">
      <div className="h-16 flex items-center px-4 border-b">
        <span className="text-lg font-semibold">WorkCentral HQ</span>
      </div>
      <nav className="flex-1 p-3 space-y-6">
        <div>
          <p className="px-3 mb-2 text-xs uppercase text-muted-foreground">Hubs</p>
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={linkCls}
                  end
                  onClick={() => trackEvent('sidebar_nav_click', { to: item.to, label: item.label }, { workspaceId: activeWorkspace?.id })}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="px-3 mb-2 text-xs uppercase text-muted-foreground">Overlays</p>
          <ul className="space-y-1">
            {overlayItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={linkCls}
                  end
                  onClick={() => trackEvent('sidebar_nav_click', { to: item.to, label: item.label }, { workspaceId: activeWorkspace?.id })}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </aside>
  );
};

export default AppSidebar;
