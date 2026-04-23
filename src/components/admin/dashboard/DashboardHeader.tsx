
import React from 'react';
import { Button } from '@/components/ui/button';
import { TrendingUp, Layers } from 'lucide-react';
import SignOutButton from '@/components/ui/SignOutButton';

const DashboardHeader: React.FC = () => {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold mb-2">Welcome to the Dashboard</h1>
        <p className="text-muted-foreground">
          Manage all services and platform operations from this central dashboard
        </p>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" className="gap-2">
          <TrendingUp className="h-4 w-4" />
          View Reports
        </Button>
        <Button className="gap-2">
          <Layers className="h-4 w-4" />
          New Course
        </Button>
        <SignOutButton variant="outline" size="default" />
      </div>
    </div>
  );
};

export default DashboardHeader;
