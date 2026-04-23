
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/pages/app/dashboard/utils';
import { Calendar } from 'lucide-react';

interface DigitalToolSubscriptionDetailsProps {
  name: string;
  subscriptionTier: string;
  purchaseDate: string;
}

const DigitalToolSubscriptionDetails: React.FC<DigitalToolSubscriptionDetailsProps> = ({
  name,
  subscriptionTier,
  purchaseDate
}) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          <span className="text-gradient-primary">{name}</span>
        </h2>
        <div className="flex items-center gap-2 mt-1">
          <Badge className="bg-primary/10 hover:bg-primary/20 text-primary border-0">
            {subscriptionTier}
          </Badge>
          <div className="flex items-center text-sm text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 mr-1" />
            Started {formatDate(purchaseDate)}
          </div>
        </div>
      </div>
      <div className="mt-2 md:mt-0">
        <Badge variant="outline" className="px-3 py-1 bg-green-50 text-green-700 border-green-200">
          Active Subscription
        </Badge>
      </div>
    </div>
  );
};

export default DigitalToolSubscriptionDetails;
