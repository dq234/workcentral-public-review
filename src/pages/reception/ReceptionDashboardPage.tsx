
import React, { useState } from "react";
import ReceptionLayout from "./ReceptionLayout";
import VisitorRegistrationForm from "./VisitorRegistrationForm";
import VisitorListPanel from "./VisitorListPanel";
import HostNotificationPanel from "./HostNotificationPanel";
import VisitorBadgeManager from "./components/VisitorBadgeManager";
import { MobileReceptionDashboard } from "@/components/reception/MobileReceptionDashboard";
import AdvancedReporting from "@/components/reception/AdvancedReporting";
import { ExternalIntegrations } from "@/components/reception/ExternalIntegrations";
import { CustomWorkflows } from "@/components/reception/CustomWorkflows";
import EnhancedReceptionOperations from "@/components/reception/EnhancedReceptionOperations";
import ReceptionDashboard from "./ReceptionDashboard";
import { useIsMobile } from "@/hooks/use-mobile";
import { useUnifiedReceptionNotifications } from "@/hooks/useUnifiedReceptionNotifications";
import { UnifiedNotificationProvider } from "@/context/UnifiedNotificationProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Plus, Users, Calendar, CheckCircle, AlertTriangle, RefreshCw } from "lucide-react";
import { useReceptionData } from "@/hooks/useReceptionData";

// Quick Stat Card Component
interface QuickStatCardProps {
  title: string;
  value: string;
  icon: React.ComponentType<any>;
  trend: string;
  color: string;
  bgColor: string;
}

const QuickStatCard: React.FC<QuickStatCardProps> = ({ title, value, icon: Icon, trend, color, bgColor }) => (
  <Card>
    <CardContent className="pt-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="text-2xl font-bold">{value}</div>
          <p className="text-xs text-muted-foreground">{trend}</p>
        </div>
        <div className={`${bgColor} p-3 rounded-lg`}>
          <Icon className={`h-6 w-6 ${color}`} />
        </div>
      </div>
    </CardContent>
  </Card>
);

// Quick Actions Panel Component
const QuickActionsPanel: React.FC = () => (
  <Card>
    <CardHeader>
      <CardTitle>Quick Actions</CardTitle>
      <CardDescription>Frequently used operations</CardDescription>
    </CardHeader>
    <CardContent className="space-y-3">
      <Button className="w-full justify-start" variant="outline">
        <Users className="h-4 w-4 mr-2" />
        Bulk Check-Out
      </Button>
      <Button className="w-full justify-start" variant="outline">
        <AlertTriangle className="h-4 w-4 mr-2" />
        Security Alert
      </Button>
      <Button className="w-full justify-start" variant="outline">
        <RefreshCw className="h-4 w-4 mr-2" />
        System Status
      </Button>
    </CardContent>
  </Card>
);

// Live Visitor Queue Component
const LiveVisitorQueue: React.FC = () => {
  const { getActiveVisitors } = useReceptionData();
  const activeVisitors = getActiveVisitors();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Live Visitor Queue ({activeVisitors.length})
        </CardTitle>
        <CardDescription>Currently active visitors and their status</CardDescription>
      </CardHeader>
      <CardContent>
        {activeVisitors.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No active visitors</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeVisitors.slice(0, 5).map((visitor) => (
              <div key={visitor.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">{visitor.first_name} {visitor.last_name}</p>
                    <p className="text-sm text-muted-foreground">{visitor.company || 'No company'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium">{visitor.host_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {visitor.check_in_time ? 
                        `${Math.floor((Date.now() - new Date(visitor.check_in_time).getTime()) / (1000 * 60))}m` : 
                        'Just now'}
                    </p>
                  </div>
                  <Badge variant={visitor.visitor_type === 'vip' ? 'destructive' : 'default'}>
                    {visitor.visitor_type || 'General'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Recent Activity Component
const RecentActivity: React.FC = () => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Clock className="h-5 w-5" />
        Recent Activity
      </CardTitle>
      <CardDescription>Latest visitor movements and system events</CardDescription>
    </CardHeader>
    <CardContent>
      <div className="space-y-3">
        <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <div>
            <p className="text-sm font-medium">John Smith checked in</p>
            <p className="text-xs text-muted-foreground">2 minutes ago</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
          <Users className="h-5 w-5 text-blue-600" />
          <div>
            <p className="text-sm font-medium">Badge printed for Sarah Wilson</p>
            <p className="text-xs text-muted-foreground">5 minutes ago</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          <div>
            <p className="text-sm font-medium">Security check completed</p>
            <p className="text-xs text-muted-foreground">8 minutes ago</p>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
);

const ReceptionDashboardPage: React.FC = () => {
  const isMobile = useIsMobile();
  const [refreshVisitors, setRefreshVisitors] = useState(0);
  const [activeView, setActiveView] = useState<'overview'>('overview');
  const { getActiveVisitors, getTodaysVisitors } = useReceptionData();
  
  // Enable unified reception notifications
  useUnifiedReceptionNotifications();

  const handleRegistered = () => setRefreshVisitors((k) => k + 1);

  // Get real data for stats
  const activeVisitors = getActiveVisitors();
  const todaysVisitors = getTodaysVisitors();

  const content = (
    <div className="space-y-6">
      {/* Header with Quick Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reception Live Dashboard</h1>
          <p className="text-muted-foreground">Real-time visitor management and operations center</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Clock className="h-4 w-4 mr-2" />
            Queue Status
          </Button>
          <Button variant="outline" size="sm">
            <CheckCircle className="h-4 w-4 mr-2" />
            Print Badges
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Check In Visitor
          </Button>
        </div>
      </div>

      {/* Quick Stats Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <QuickStatCard 
          title="Active Now" 
          value={activeVisitors.length.toString()} 
          icon={Users} 
          trend={activeVisitors.length > 5 ? "High activity" : "Normal"} 
          color="text-green-600" 
          bgColor="bg-green-50" 
        />
        <QuickStatCard 
          title="Today's Total" 
          value={todaysVisitors.length.toString()} 
          icon={Calendar} 
          trend="vs yesterday" 
          color="text-blue-600" 
          bgColor="bg-blue-50" 
        />
        <QuickStatCard 
          title="Avg Wait Time" 
          value="3.2m" 
          icon={Clock} 
          trend="-0.8m" 
          color="text-orange-600" 
          bgColor="bg-orange-50" 
        />
        <QuickStatCard 
          title="Queue Length" 
          value={activeVisitors.length.toString()} 
          icon={Users} 
          trend={activeVisitors.length > 10 ? "Busy" : "Normal"} 
          color="text-purple-600" 
          bgColor="bg-purple-50" 
        />
      </div>

      {/* Main Dashboard Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Registration and Quick Actions */}
        <div className="space-y-6">
          <VisitorRegistrationForm onRegistered={handleRegistered} />
          <QuickActionsPanel />
        </div>
        
        {/* Center and Right Columns - Live Operations */}
        <div className="lg:col-span-2 space-y-6">
          <LiveVisitorQueue />
          <div className="grid md:grid-cols-2 gap-6">
            <VisitorBadgeManager />
            <HostNotificationPanel />
          </div>
          <RecentActivity />
        </div>
      </div>
    </div>
  );

  return (
    <UnifiedNotificationProvider>
      <ReceptionLayout>
        {isMobile ? (
          <MobileReceptionDashboard>
            {content}
          </MobileReceptionDashboard>
        ) : (
          content
        )}
      </ReceptionLayout>
    </UnifiedNotificationProvider>
  );
};

export default ReceptionDashboardPage;
