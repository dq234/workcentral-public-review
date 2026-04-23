
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Server, Home } from 'lucide-react';

const DashboardNavigationSection: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleNavigateToDashboard = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/auth?returnTo=/dashboard');
    }
  };

  const handleNavigateToServices = () => {
    if (user) {
      navigate('/services');
    } else {
      navigate('/auth?returnTo=/services');
    }
  };

  const handleNavigateToHome = () => {
    if (user) {
      navigate('/home');
    } else {
      navigate('/auth?returnTo=/home');
    }
  };

  if (!user) return null;

  return (
    <section className="py-12 bg-primary/5">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Your Business Dashboard</h2>
          <p className="text-lg text-muted-foreground text-center mb-8">
            Welcome back! Access all your business services and manage your account from these dashboards.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Home Dashboard Card */}
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-center justify-center mb-4">
                <Home className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-center mb-3">Home Dashboard</h3>
              <p className="text-muted-foreground mb-6 text-center">
                Your main dashboard with quick access to all services and features.
              </p>
              <Button 
                onClick={handleNavigateToHome} 
                className="w-full"
              >
                Go to Home Dashboard
                <Home className="ml-2 h-4 w-4" />
              </Button>
            </div>

            {/* Customer Dashboard Card */}
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-center justify-center mb-4">
                <LayoutDashboard className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-center mb-3">Customer Dashboard</h3>
              <p className="text-muted-foreground mb-6 text-center">
                Manage your business registrations, workspace bookings, and subscriptions.
              </p>
              <Button 
                onClick={handleNavigateToDashboard} 
                className="w-full"
              >
                Go to Customer Dashboard
                <LayoutDashboard className="ml-2 h-4 w-4" />
              </Button>
            </div>

            {/* Services Dashboard Card */}
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-center justify-center mb-4">
                <Server className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-center mb-3">Services Dashboard</h3>
              <p className="text-muted-foreground mb-6 text-center">
                View and manage all your service subscriptions and service-specific settings.
              </p>
              <Button 
                onClick={handleNavigateToServices} 
                className="w-full"
              >
                Go to Services Dashboard
                <Server className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardNavigationSection;
