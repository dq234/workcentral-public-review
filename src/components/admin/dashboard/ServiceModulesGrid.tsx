
import React from 'react';
import { 
  Users, BookOpen, Building2, Shield, Calendar, 
  CreditCard, FileText, Zap 
} from 'lucide-react';
import ServiceModuleCard, { ServiceModuleProps } from './ServiceModuleCard';

const ServiceModulesGrid: React.FC = () => {
  const serviceModules: ServiceModuleProps[] = [
    {
      title: 'Learning Management',
      description: 'Manage courses, enrollments, and assessments',
      icon: <BookOpen className="h-6 w-6 text-blue-600" />,
      link: '/app/admin/courses',
      count: '42 Courses',
      color: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      title: 'Virtual Office',
      description: 'Manage addresses, mail forwarding, and office services',
      icon: <Building2 className="h-6 w-6 text-green-600" />,
      link: '/app/admin/virtual-office',
      count: '24 Active',
      color: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      title: 'User Management',
      description: 'Manage user accounts, roles, and permissions',
      icon: <Users className="h-6 w-6 text-purple-600" />,
      link: '/app/admin/users',
      count: '1,248 Users',
      color: 'bg-purple-50 dark:bg-purple-900/20'
    },
    {
      title: 'Business Registration',
      description: 'Oversee business formation and registration services',
      icon: <FileText className="h-6 w-6 text-orange-600" />,
      link: '/app/admin/business-setup',
      count: '156 Businesses',
      color: 'bg-orange-50 dark:bg-orange-900/20'
    },
    {
      title: 'Billing & Subscriptions',
      description: 'Manage payment processing and subscription plans',
      icon: <CreditCard className="h-6 w-6 text-red-600" />,
      link: '/app/admin/billing',
      count: '58 Plans',
      color: 'bg-red-50 dark:bg-red-900/20'
    },
    {
      title: 'Appointments',
      description: 'Manage consultations and service appointments',
      icon: <Calendar className="h-6 w-6 text-amber-600" />,
      link: '/app/admin/appointments',
      count: '35 Today',
      color: 'bg-amber-50 dark:bg-amber-900/20'
    },
    {
      title: 'System Security',
      description: 'Manage access control and security settings',
      icon: <Shield className="h-6 w-6 text-indigo-600" />,
      link: '/app/admin/security',
      count: 'Protected',
      color: 'bg-indigo-50 dark:bg-indigo-900/20'
    },
    {
      title: 'System Settings',
      description: 'Configure global settings and integrations',
      icon: <Zap className="h-6 w-6 text-slate-600" />,
      link: '/app/admin/settings',
      count: 'All Systems',
      color: 'bg-slate-50 dark:bg-slate-900/20'
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {serviceModules.map((module, index) => (
        <ServiceModuleCard key={index} {...module} />
      ))}
    </div>
  );
};

export default ServiceModulesGrid;
