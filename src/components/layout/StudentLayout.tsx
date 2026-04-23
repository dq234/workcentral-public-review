
import React from 'react';
import { Outlet } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  BookOpen, GraduationCap, Calendar, Award, UserCircle, 
  Home, BarChart3, PlayCircle, Settings 
} from 'lucide-react';

const StudentLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const sidebarItems = [
    { label: 'Dashboard', icon: <Home size={20} />, path: '/student' },
    { label: 'My Courses', icon: <BookOpen size={20} />, path: '/student/courses' },
    { label: 'Workshops', icon: <Calendar size={20} />, path: '/student/workshops' },
    { label: 'Certificates', icon: <Award size={20} />, path: '/student/certificates' },
    { label: 'Profile', icon: <UserCircle size={20} />, path: '/student/profile' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col md:flex-row">
      <Helmet>
        <title>Student Portal | Recraft LMS</title>
        <meta name="description" content="Access your courses, workshops, certificates, and profile in the Recraft LMS Student Portal." />
        <link rel="canonical" href={`${window.location.origin}${location.pathname}`} />
      </Helmet>

      {/* Sidebar */}
      <div className="md:w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
        <div className="p-6">
          <Link to="/student" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">Recraft</span>
          </Link>
        </div>
        <nav className="px-4 pb-6">
          <ul className="space-y-1">
            {sidebarItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
          <div className="container mx-auto flex justify-between items-center">
            <h1 className="text-xl font-bold">Student Portal</h1>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate('/student/profile')}
                className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-primary transition-colors"
              >
                <UserCircle size={24} />
                <span className="hidden md:inline">My Profile</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">
          <div className="container mx-auto">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 text-center text-sm text-gray-500 dark:text-gray-400">
          <div className="container mx-auto">
            Recraft LMS &copy; {new Date().getFullYear()} All rights reserved.
          </div>
        </footer>
      </div>
    </div>
  );
};

export default StudentLayout;
