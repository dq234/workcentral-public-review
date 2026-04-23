
import React from 'react';
import { Badge } from "@/components/ui/badge";

export const getStatusBadge = (status: string): React.ReactNode => {
  switch (status.toLowerCase()) {
    case 'active':
    case 'completed':
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">{status}</Badge>;
    case 'pending':
    case 'in_progress':
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">{status.replace('_', ' ')}</Badge>;
    case 'expired':
    case 'cancelled':
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">{status}</Badge>;
    default:
      return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">{status}</Badge>;
  }
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const getPlanDisplayName = (planId: string): string => {
  switch (planId) {
    case 'basic':
      return 'Basic Plan';
    case 'standard':
      return 'Standard Plan';
    case 'premium':
      return 'Premium Plan';
    default:
      return planId.charAt(0).toUpperCase() + planId.slice(1);
  }
};
