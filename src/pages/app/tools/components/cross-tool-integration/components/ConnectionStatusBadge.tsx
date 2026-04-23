
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { ConnectedTool } from '../types';

interface ConnectionStatusBadgeProps {
  status: ConnectedTool['connectionStatus'];
}

const ConnectionStatusBadge: React.FC<ConnectionStatusBadgeProps> = ({ status }) => {
  if (status === 'active') {
    return (
      <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-200 px-1.5">
        Connected
      </Badge>
    );
  }
  
  if (status === 'pending') {
    return (
      <Badge className="ml-2 bg-yellow-100 text-yellow-800 hover:bg-yellow-200 px-1.5">
        Pending
      </Badge>
    );
  }
  
  return null;
};

export default ConnectionStatusBadge;
