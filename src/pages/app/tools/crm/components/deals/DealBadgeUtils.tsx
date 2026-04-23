
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle } from "lucide-react";

export const renderStageBadge = (stage: string) => {
  let color = "";
  switch (stage) {
    case "prospect":
      color = "bg-blue-100 text-blue-800";
      break;
    case "qualified":
      color = "bg-purple-100 text-purple-800";
      break;
    case "proposal":
      color = "bg-yellow-100 text-yellow-800";
      break;
    case "negotiation":
      color = "bg-orange-100 text-orange-800";
      break;
    case "closed-won":
    case "closed_won":
      color = "bg-green-100 text-green-800";
      break;
    case "closed-lost":
    case "closed_lost":
      color = "bg-red-100 text-red-800";
      break;
    default:
      color = "bg-gray-100 text-gray-800";
  }
  
  return (
    <Badge className={color} variant="outline">
      {stage.replace('_', ' ')}
    </Badge>
  );
};

export const renderStatusBadge = (status: string) => {
  let variant: "outline" | "secondary" | "destructive" = "outline";
  let icon = null;
  
  switch (status) {
    case "open":
      variant = "outline";
      break;
    case "closed":
      variant = "secondary";
      break;
    case "closed-won":
      icon = <CheckCircle className="h-3 w-3 mr-1" />;
      variant = "secondary";
      break;
    case "closed-lost":
      icon = <XCircle className="h-3 w-3 mr-1" />;
      variant = "destructive";
      break;
    default:
      variant = "outline";
  }
  
  return (
    <Badge variant={variant} className="flex items-center">
      {icon}
      {status}
    </Badge>
  );
};
