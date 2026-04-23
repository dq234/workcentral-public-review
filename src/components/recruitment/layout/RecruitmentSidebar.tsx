
import { cn } from '@/lib/utils';
import { useRecruitmentAuth } from '@/hooks/recruitment/useRecruitmentAuth';
import { NavLink } from 'react-router-dom';
import { 
  Briefcase, 
  Users, 
  GitBranch,
  Calendar,
  BarChart3,
  Settings,
  Building2,
  UserCheck,
  Plus
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/recruitment', icon: BarChart3, roles: ['all'] },
  { name: 'Jobs', href: '/recruitment/jobs', icon: Briefcase, roles: ['Employer', 'Recruiter', 'HiringManager'] },
  { name: 'Candidates', href: '/recruitment/candidates', icon: Users, roles: ['all'] },
  { name: 'Pipeline', href: '/recruitment/pipeline', icon: GitBranch, roles: ['all'] },
  { name: 'Interviews', href: '/recruitment/interviews', icon: Calendar, roles: ['all'] },
  { name: 'Reports', href: '/recruitment/reports', icon: BarChart3, roles: ['Employer', 'Recruiter'] },
  { name: 'Organization', href: '/recruitment/organization', icon: Building2, roles: ['Employer'] },
  { name: 'Settings', href: '/recruitment/settings', icon: Settings, roles: ['all'] },
];

const RecruitmentSidebar = () => {
  const { profile, organization } = useRecruitmentAuth();

  const filteredNavigation = navigation.filter(item => 
    item.roles.includes('all') || 
    (profile?.role && item.roles.includes(profile.role))
  );

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white border-r border-gray-200 px-6 pb-4">
        <div className="flex h-16 shrink-0 items-center">
          <div className="flex items-center gap-3">
            {organization?.logo_url ? (
              <img 
                className="h-8 w-8 rounded-lg" 
                src={organization.logo_url} 
                alt={organization.name}
              />
            ) : (
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Building2 className="h-5 w-5 text-white" />
              </div>
            )}
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                {organization?.name || 'Workcentral'}
              </h1>
              <p className="text-xs text-gray-500">Talent Core</p>
            </div>
          </div>
        </div>
        
        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-7">
            <li>
              <ul role="list" className="-mx-2 space-y-1">
                {filteredNavigation.map((item) => (
                  <li key={item.name}>
                    <NavLink
                      to={item.href}
                      className={({ isActive }) =>
                        cn(
                          isActive
                            ? 'bg-primary text-white'
                            : 'text-gray-700 hover:text-primary hover:bg-gray-50',
                          'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold'
                        )
                      }
                    >
                      <item.icon
                        className="h-5 w-5 shrink-0"
                        aria-hidden="true"
                      />
                      {item.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </li>
            
            {/* Quick Actions */}
            <li className="mt-auto">
              <div className="text-xs font-semibold leading-6 text-gray-400 mb-2">
                Quick Actions
              </div>
              <ul role="list" className="-mx-2 space-y-1">
                <li>
                  <NavLink
                    to="/recruitment/jobs/new"
                    className="text-gray-700 hover:text-primary hover:bg-gray-50 group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold"
                  >
                    <Plus className="h-5 w-5 shrink-0" />
                    New Job
                  </NavLink>
                </li>
              </ul>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default RecruitmentSidebar;
