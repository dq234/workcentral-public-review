
import React from 'react';
import { 
  Card, 
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LucideIcon } from "lucide-react";

interface ServiceItemProps {
  id: string;
  title: string;
  status: string;
  icon: LucideIcon;
  metadata: Record<string, any>;
  statusBadge: React.ReactNode;
  createdDate: string;
  children?: React.ReactNode;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

const ServiceItem: React.FC<ServiceItemProps> = ({
  id,
  title,
  status,
  icon: Icon,
  metadata,
  statusBadge,
  createdDate,
  children,
  primaryAction,
  secondaryAction
}) => {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row">
          <div className="p-6 flex items-center justify-center bg-muted sm:w-24">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <div className="p-6 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 gap-2">
              <h3 className="text-lg font-semibold">{title}</h3>
              <div className="flex items-center gap-1 text-sm">
                {statusBadge}
              </div>
            </div>
            
            {children}
            
            <div className="flex justify-between items-center mt-4">
              <span className="text-sm text-muted-foreground">ID: {id.substring(0, 8)}</span>
              <div className="flex gap-2">
                {secondaryAction && (
                  <Button variant="outline" size="sm" onClick={secondaryAction.onClick}>
                    {secondaryAction.label}
                  </Button>
                )}
                {primaryAction && (
                  <Button variant="outline" size="sm" onClick={primaryAction.onClick}>
                    {primaryAction.label}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceItem;
