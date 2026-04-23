
import React from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, CheckCircle } from 'lucide-react';

interface IntegrationType {
  connected: boolean;
  name: string;
  status: string;
  lastSync: string;
}

interface IntegrationCardProps {
  integration: IntegrationType;
}

const IntegrationCard: React.FC<IntegrationCardProps> = ({ integration }) => {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold">{integration.name}</h3>
        <p className="text-sm text-muted-foreground">
          Status:{" "}
          <Badge
            variant="secondary"
            className={
              integration.status === "active"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }
          >
            {integration.status === "active" ? (
              <>
                <CheckCircle className="mr-1 h-3 w-3" />
                Active
              </>
            ) : (
              "Inactive"
            )}
          </Badge>
        </p>
      </div>
      <Button variant="outline" size="sm">
        <ExternalLink className="mr-2 h-4 w-4" />
        Manage
      </Button>
    </div>
  );
};

export default IntegrationCard;
