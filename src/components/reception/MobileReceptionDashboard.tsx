import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { useReceptionData } from '@/hooks/useReceptionData';
import { 
  Users, 
  UserCheck, 
  Calendar, 
  Clock, 
  MapPin, 
  TrendingUp,
  Menu,
  Plus,
  QrCode,
  Bell,
  Search,
  Filter
} from 'lucide-react';

interface MobileReceptionDashboardProps {
  children: React.ReactNode;
}

export const MobileReceptionDashboard: React.FC<MobileReceptionDashboardProps> = ({ children }) => {
  const isMobile = useIsMobile();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { getActiveVisitors, getTodaysVisitors } = useReceptionData();
  
  const activeVisitors = getActiveVisitors()?.length || 0;
  const todaysVisitors = getTodaysVisitors()?.length || 0;

  if (!isMobile) {
    return <div>{children}</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 bg-background border-b shadow-sm">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80">
                <SheetHeader>
                  <SheetTitle>Reception Menu</SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Live Operations</h3>
                    <Button variant="ghost" className="w-full justify-start">
                      <Users className="h-4 w-4 mr-3" />
                      Live Dashboard
                    </Button>
                    <Button variant="ghost" className="w-full justify-start">
                      <UserCheck className="h-4 w-4 mr-3" />
                      Check-In/Out
                    </Button>
                    <Button variant="ghost" className="w-full justify-start">
                      <Users className="h-4 w-4 mr-3" />
                      Queue Management
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Visitor Management</h3>
                    <Button variant="ghost" className="w-full justify-start">
                      <Users className="h-4 w-4 mr-3" />
                      Active Visitors
                    </Button>
                    <Button variant="ghost" className="w-full justify-start">
                      <Calendar className="h-4 w-4 mr-3" />
                      Pre-registrations
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Operations</h3>
                    <Button variant="ghost" className="w-full justify-start">
                      <QrCode className="h-4 w-4 mr-3" />
                      Badge Management
                    </Button>
                    <Button variant="ghost" className="w-full justify-start">
                      <TrendingUp className="h-4 w-4 mr-3" />
                      Analytics
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            <h1 className="text-lg font-semibold">Reception</h1>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm">
              <Search className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Bell className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Quick Stats Bar */}
      <div className="bg-muted/50 p-4 border-b">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-full">
              <UserCheck className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Active Now</p>
              <p className="text-lg font-bold text-green-600">{activeVisitors}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-full">
              <Calendar className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Today</p>
              <p className="text-lg font-bold">{todaysVisitors}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-4">
        <div className="grid grid-cols-2 gap-3">
          <Button className="h-16 flex-col space-y-1">
            <Plus className="h-5 w-5" />
            <span className="text-xs">New Visitor</span>
          </Button>
          <Button variant="outline" className="h-16 flex-col space-y-1">
            <QrCode className="h-5 w-5" />
            <span className="text-xs">Scan Badge</span>
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4">
        {children}
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t">
        <div className="grid grid-cols-5 h-16">
          <Button variant="ghost" className="flex-col space-y-1 h-full">
            <Users className="h-4 w-4" />
            <span className="text-xs">Live</span>
          </Button>
          <Button variant="ghost" className="flex-col space-y-1 h-full">
            <UserCheck className="h-4 w-4" />
            <span className="text-xs">Queue</span>
          </Button>
          <Button variant="ghost" className="flex-col space-y-1 h-full">
            <QrCode className="h-4 w-4" />
            <span className="text-xs">Badges</span>
          </Button>
          <Button variant="ghost" className="flex-col space-y-1 h-full">
            <TrendingUp className="h-4 w-4" />
            <span className="text-xs">Analytics</span>
          </Button>
          <Button variant="ghost" className="flex-col space-y-1 h-full">
            <Bell className="h-4 w-4" />
            <span className="text-xs">Alerts</span>
          </Button>
        </div>
      </nav>
    </div>
  );
};