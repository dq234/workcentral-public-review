
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/pages/app/dashboard/utils";

interface DigitalToolSubscriptionCardProps {
  name: string;
  subscriptionTier: string;
  purchaseDate: string;
}

const DigitalToolSubscriptionCard: React.FC<DigitalToolSubscriptionCardProps> = ({
  name,
  subscriptionTier,
  purchaseDate
}) => {
  return (
    <Card className="mb-6">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl">
              {name} - {subscriptionTier}
            </CardTitle>
            <CardDescription>
              Purchased on {formatDate(purchaseDate)}
            </CardDescription>
          </div>
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            Active
          </Badge>
        </div>
      </CardHeader>
    </Card>
  );
};

export default DigitalToolSubscriptionCard;
