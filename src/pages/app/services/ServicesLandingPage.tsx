
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Users, 
  FileText, 
  Mail, 
  Calendar,
  ArrowRight 
} from 'lucide-react';

const ServicesLandingPage: React.FC = () => {
  const navigate = useNavigate();

  const services = [
    {
      title: 'Virtual Office',
      description: 'Professional business address and mail handling services',
      icon: <Mail className="h-6 w-6" />,
      path: '/app/virtual-office-management/mail',
      color: 'text-blue-500'
    },
    {
      title: 'Physical Office',
      description: 'Book meeting rooms and workspace facilities',
      icon: <Building2 className="h-6 w-6" />,
      path: '/app/physical-office-management/bookings',
      color: 'text-green-500'
    },
    {
      title: 'Business Setup',
      description: 'Company registration and legal setup services',
      icon: <FileText className="h-6 w-6" />,
      path: '/business-setup',
      color: 'text-purple-500'
    },
    {
      title: 'Team Management',
      description: 'Manage your team members and permissions',
      icon: <Users className="h-6 w-6" />,
      path: '/app/team',
      color: 'text-orange-500'
    },
    {
      title: 'Meeting Booking',
      description: 'Schedule meetings and manage your calendar',
      icon: <Calendar className="h-6 w-6" />,
      path: '/app/booking',
      color: 'text-teal-500'
    }
  ];

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Services</h1>
        <p className="text-muted-foreground">
          Manage all your business services from one central location
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <Card key={service.title} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className={service.color}>
                  {service.icon}
                </div>
                {service.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                {service.description}
              </p>
              <Button 
                onClick={() => navigate(service.path)}
                className="w-full"
                variant="outline"
              >
                Access Service
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ServicesLandingPage;
