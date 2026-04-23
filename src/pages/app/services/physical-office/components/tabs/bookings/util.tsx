
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  XCircle, 
  Circle 
} from "lucide-react";

export const getBookingStatusBadge = (status: string) => {
  switch (status) {
    case 'confirmed':
      return (
        <Badge variant="outline" className="bg-green-50 text-green-600 hover:bg-green-50 border-green-200">
          <CheckCircle className="h-3.5 w-3.5 mr-1" />
          Confirmed
        </Badge>
      );
    case 'pending':
      return (
        <Badge variant="outline" className="bg-yellow-50 text-yellow-600 hover:bg-yellow-50 border-yellow-200">
          <Clock className="h-3.5 w-3.5 mr-1" />
          Pending
        </Badge>
      );
    case 'active':
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-600 hover:bg-blue-50 border-blue-200">
          <CheckCircle className="h-3.5 w-3.5 mr-1" />
          Active
        </Badge>
      );
    case 'cancelled':
      return (
        <Badge variant="outline" className="bg-red-50 text-red-600 hover:bg-red-50 border-red-200">
          <XCircle className="h-3.5 w-3.5 mr-1" />
          Cancelled
        </Badge>
      );
    case 'completed':
      return (
        <Badge variant="outline" className="bg-gray-50 text-gray-600 hover:bg-gray-50 border-gray-200">
          <CheckCircle className="h-3.5 w-3.5 mr-1" />
          Completed
        </Badge>
      );
    default:
      return (
        <Badge variant="outline">
          <Circle className="h-3.5 w-3.5 mr-1" />
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
      );
  }
};
