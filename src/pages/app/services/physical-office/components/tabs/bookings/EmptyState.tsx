
import React from 'react';
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface EmptyStateProps {
  type: 'room' | 'coworking';
}

export const EmptyState: React.FC<EmptyStateProps> = ({ type }) => (
  <div className="flex flex-col items-center justify-center py-12 text-center">
    <Calendar className="h-12 w-12 mb-4 text-muted-foreground opacity-50" />
    <h3 className="text-lg font-semibold mb-2">No {type === 'room' ? 'room' : 'coworking'} bookings</h3>
    <p className="text-muted-foreground mb-6 max-w-md">
      You don't have any {type === 'room' ? 'meeting room' : 'coworking space'} bookings at the moment.
    </p>
    <Button className="mt-2" asChild>
      <Link to="/office-solutions">
        {type === 'room' ? 'Book a Room' : 'Book Coworking Space'}
      </Link>
    </Button>
  </div>
);

export default EmptyState;
