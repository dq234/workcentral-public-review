import React from 'react';
import { NavLink } from 'react-router-dom';
import { GraduationCap, Megaphone, FolderKanban, BarChart3 } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { useWorkspace } from '@/hooks/useWorkspace';

const MobileWorkSwitcher: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  return (
    <nav className="md:hidden sticky bottom-0 inset-x-0 border-t bg-card/95 backdrop-blur p-2">
      <ul className="grid grid-cols-4 gap-2">
        <li>
          <NavLink
            to="/hq/lms"
            className="flex flex-col items-center py-1 text-sm"
            onClick={() => trackEvent('mobile_switch_hub', { to: '/hq/lms', label: 'LMS' }, { workspaceId: activeWorkspace?.id })}
          >
            <GraduationCap className="h-5 w-5" />
            <span>LMS</span>
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/hq/marketing"
            className="flex flex-col items-center py-1 text-sm"
            onClick={() => trackEvent('mobile_switch_hub', { to: '/hq/marketing', label: 'Marketing' }, { workspaceId: activeWorkspace?.id })}
          >
            <Megaphone className="h-5 w-5" />
            <span>Marketing</span>
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/hq/projects"
            className="flex flex-col items-center py-1 text-sm"
            onClick={() => trackEvent('mobile_switch_hub', { to: '/hq/projects', label: 'Projects' }, { workspaceId: activeWorkspace?.id })}
          >
            <FolderKanban className="h-5 w-5" />
            <span>Projects</span>
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/internal/sales"
            className="flex flex-col items-center py-1 text-sm"
            onClick={() => trackEvent('mobile_switch_hub', { to: '/internal/sales', label: 'Sales' }, { workspaceId: activeWorkspace?.id })}
          >
            <BarChart3 className="h-5 w-5" />
            <span>Sales</span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
};

export default MobileWorkSwitcher;
