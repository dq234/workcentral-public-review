
import React from 'react';
import { Activity, Clock, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import ServiceCard from '../ServiceCard';
import { 
  Building2, 
  FileText, 
  Briefcase, 
  BarChart3, 
  Users, 
  BookOpen,
  ChevronRight 
} from "lucide-react";
import DashboardAnalytics from '../components/analytics/DashboardAnalytics';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface ServiceCounts {
  virtualOffice: number;
  businessSetups: number;
  physicalOffice: number;
  digitalTools: number;
  recruitment: number;
  training: number;
}

interface OverviewTabProps {
  loading: boolean;
  serviceCounts: ServiceCounts;
  onViewDetails: (tab: string) => void;
  analytics?: {
    serviceData: { name: string; count: number }[];
    activities: any[];
    billingInfo: {
      nextPayment?: {
        amount: number;
        date: string;
        service: string;
      };
      recentInvoices: any[];
    };
  };
}

const OverviewTab: React.FC<OverviewTabProps> = ({
  loading,
  serviceCounts,
  onViewDetails,
  analytics
}) => {
  // Calculate total services
  const totalServices = Object.values(serviceCounts).reduce((a, b) => a + b, 0);
  
  // Calculate service health
  const servicesHealth = {
    total: totalServices,
    active: totalServices - 1, // Example calculation, should be based on actual data
    pending: 1, // Example, should come from real data
    health: totalServices > 0 ? ((totalServices - 1) / totalServices) * 100 : 100,
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="flex flex-col items-center">
          <Clock className="animate-spin h-8 w-8 mb-4 text-primary" />
          <p>Loading your services...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Service Health Summary */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 rounded-lg border border-primary/20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold">Your Services Overview</h2>
            <p className="text-muted-foreground">Manage all your business services in one place</p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="bg-white/90 px-3 py-2 rounded-md shadow-sm flex items-center gap-2">
              <div className={`h-3 w-3 rounded-full ${servicesHealth.health > 80 ? 'bg-green-500' : servicesHealth.health > 50 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
              <span className="text-sm font-medium">Service Health: {Math.round(servicesHealth.health)}%</span>
            </div>
            
            <Badge variant="outline" className="bg-white/90 px-3 py-2 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-green-500 mr-1" />
              <span className="text-sm">{servicesHealth.active} Active</span>
            </Badge>
            
            {servicesHealth.pending > 0 && (
              <Badge variant="outline" className="bg-white/90 px-3 py-2 shadow-sm">
                <AlertCircle className="h-3.5 w-3.5 text-amber-500 mr-1" />
                <span className="text-sm">{servicesHealth.pending} Pending</span>
              </Badge>
            )}
          </div>
        </div>
      </div>
      
      {/* Service Categories */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ServiceCard
          title="Virtual Office"
          count={serviceCounts.virtualOffice}
          description="Active subscriptions"
          icon={Building2}
          tabKey="virtual-office"
          onViewDetails={onViewDetails}
        />

        <ServiceCard
          title="Business Setup"
          count={serviceCounts.businessSetups}
          description="Registrations"
          icon={FileText}
          tabKey="business-setups"
          onViewDetails={onViewDetails}
        />

        <ServiceCard
          title="Physical Office"
          count={serviceCounts.physicalOffice}
          description="Space bookings"
          icon={Briefcase}
          tabKey="physical-office"
          onViewDetails={onViewDetails}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ServiceCard
          title="Digital Tools"
          count={serviceCounts.digitalTools}
          description="Active subscriptions"
          icon={BarChart3}
          tabKey="digital-tools"
          onViewDetails={onViewDetails}
        />

        <ServiceCard
          title="Recruitment"
          count={serviceCounts.recruitment}
          description="Recruitment services"
          icon={Users}
          tabKey="recruitment"
          onViewDetails={onViewDetails}
        />

        <ServiceCard
          title="Training"
          count={serviceCounts.training}
          description="Training programs"
          icon={BookOpen}
          tabKey="training"
          onViewDetails={onViewDetails}
        />
      </div>

      {/* Quick Actions Card */}
      <Card className="bg-card shadow-sm border border-muted">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Quick Actions</CardTitle>
          <CardDescription>Start managing your business</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Button variant="outline" className="justify-start h-auto py-3 px-4" onClick={() => onViewDetails('virtual-office')}>
            <div className="flex flex-col items-start">
              <div className="flex items-center text-primary">
                <Building2 className="h-4 w-4 mr-2" />
                <span className="font-medium">Add a Virtual Office</span>
              </div>
              <span className="text-xs text-muted-foreground mt-1">Get a prestigious business address</span>
            </div>
            <ChevronRight className="h-4 w-4 ml-auto" />
          </Button>
          
          <Button variant="outline" className="justify-start h-auto py-3 px-4" onClick={() => onViewDetails('digital-tools')}>
            <div className="flex flex-col items-start">
              <div className="flex items-center text-primary">
                <BarChart3 className="h-4 w-4 mr-2" />
                <span className="font-medium">Add Digital Tools</span>
              </div>
              <span className="text-xs text-muted-foreground mt-1">Improve your productivity</span>
            </div>
            <ChevronRight className="h-4 w-4 ml-auto" />
          </Button>
          
          <Button variant="outline" className="justify-start h-auto py-3 px-4" onClick={() => onViewDetails('recruitment')}>
            <div className="flex flex-col items-start">
              <div className="flex items-center text-primary">
                <Users className="h-4 w-4 mr-2" />
                <span className="font-medium">Hire Staff</span>
              </div>
              <span className="text-xs text-muted-foreground mt-1">Find the right talent</span>
            </div>
            <ChevronRight className="h-4 w-4 ml-auto" />
          </Button>
          
          <Button variant="outline" className="justify-start h-auto py-3 px-4" onClick={() => onViewDetails('training')}>
            <div className="flex flex-col items-start">
              <div className="flex items-center text-primary">
                <BookOpen className="h-4 w-4 mr-2" />
                <span className="font-medium">Schedule Training</span>
              </div>
              <span className="text-xs text-muted-foreground mt-1">Develop your team's skills</span>
            </div>
            <ChevronRight className="h-4 w-4 ml-auto" />
          </Button>
        </CardContent>
      </Card>

      {/* Analytics section */}
      {analytics && (
        <DashboardAnalytics 
          serviceData={analytics.serviceData}
          activities={analytics.activities}
          billingInfo={analytics.billingInfo}
        />
      )}

      {/* Recent activity section - only show if analytics isn't available */}
      {!analytics && (
        <>
          <h3 className="text-xl font-semibold mt-8 mb-4">Recent Activity</h3>
          <div className="border rounded-lg p-6 bg-muted/20">
            <div className="text-center py-8">
              <Activity className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium mb-1">No Recent Activity</h3>
              <p className="text-muted-foreground mb-4">Your recent service activities will appear here.</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default OverviewTab;
