import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  GraduationCap, 
  BookOpen, 
  Award, 
  Calendar, 
  User, 
  LayoutDashboard 
} from 'lucide-react';

const StudentNavigation: React.FC = () => {
  const location = useLocation();

  const navigationItems = [
    {
      label: 'Dashboard',
      path: '/student/dashboard',
      icon: LayoutDashboard
    },
    {
      label: 'My Courses',
      path: '/student/courses',
      icon: BookOpen
    },
    {
      label: 'Certificates',
      path: '/student/certificates',
      icon: Award
    },
    {
      label: 'Workshops',
      path: '/student/workshops',
      icon: Calendar
    },
    {
      label: 'Profile',
      path: '/student/profile',
      icon: User
    }
  ];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/student/dashboard" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold text-gray-900">Learning Portal</span>
          </Link>

          <div className="hidden md:flex items-center space-x-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || 
                location.pathname.startsWith(item.path + '/');

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-white"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Mobile menu button could go here */}
        </div>
      </div>
    </nav>
  );
};

export default StudentNavigation;