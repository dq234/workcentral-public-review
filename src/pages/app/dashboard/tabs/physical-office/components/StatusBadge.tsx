
import React from 'react';
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: string;
}

export const getStatusBadge = (status: string) => {
  switch (status) {
    case 'active':
    case 'confirmed':
      return <Badge className="bg-green-500">{status === 'active' ? 'Active' : 'Confirmed'}</Badge>;
    case 'pending':
      return <Badge className="bg-yellow-500">Pending</Badge>;
    case 'expired':
    case 'cancelled':
      return <Badge className="bg-red-500">{status === 'expired' ? 'Expired' : 'Cancelled'}</Badge>;
    case 'completed':
      return <Badge className="bg-blue-500">Completed</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  return getStatusBadge(status);
};

export default StatusBadge;
