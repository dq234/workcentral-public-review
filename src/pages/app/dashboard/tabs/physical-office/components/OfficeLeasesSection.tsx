
import React from 'react';
import { format } from 'date-fns';
import { MapPin, Users, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OfficeLease } from "@/types/workspace";
import { getStatusBadge } from './StatusBadge';

interface OfficeLeasesProps {
  leases: OfficeLease[];
}

const OfficeLeasesSection: React.FC<OfficeLeasesProps> = ({ leases }) => {
  if (!leases || leases.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Your Office Leases</h2>
        <Button variant="outline" size="sm" onClick={() => window.location.href = "/app/services/physical-office"}>
          View All Leases
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {leases.slice(0, 2).map((lease) => (
          <Card key={lease.id}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">
                  {lease.suite?.location_name} - Suite {lease.suite?.suite_number}
                </CardTitle>
                {getStatusBadge(lease.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center text-sm">
                <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>{lease.suite?.location_name}</span>
              </div>
              
              <div className="flex items-center text-sm">
                <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>Capacity: {lease.suite?.capacity} persons</span>
              </div>
              
              <div className="flex items-center text-sm">
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>
                  {format(new Date(lease.start_date), 'MMM d, yyyy')} - {format(new Date(lease.end_date), 'MMM d, yyyy')}
                </span>
              </div>
              
              <div className="pt-3">
                <Button variant="outline" className="w-full" onClick={() => window.location.href = "/app/services/physical-office"}>
                  Manage Lease
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};

export default OfficeLeasesSection;
