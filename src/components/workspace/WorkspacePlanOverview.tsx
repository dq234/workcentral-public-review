import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, Calendar, MapPin, CreditCard, ArrowUpRight } from 'lucide-react';

interface WorkspacePlanOverviewProps {
  data: any;
}

export const WorkspacePlanOverview: React.FC<WorkspacePlanOverviewProps> = ({ data }) => {
  const { plan } = data;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getDaysUntilRenewal = () => {
    const renewalDate = new Date(plan.renewalDate);
    const today = new Date();
    const diffTime = renewalDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-full">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">{plan.type}</CardTitle>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {plan.address}
              </p>
            </div>
          </div>
          <Badge variant={plan.status === 'active' ? 'default' : 'secondary'} className="capitalize">
            {plan.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Plan Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="font-medium text-sm">Plan Details</h3>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Start Date:</span>
                <span>{formatDate(plan.startDate)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Renewal Date:</span>
                <span>{formatDate(plan.renewalDate)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Days until renewal:</span>
                <Badge variant="outline">{getDaysUntilRenewal()} days</Badge>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-medium text-sm">Included Features</h3>
            <div className="flex flex-wrap gap-1">
              {plan.features.map((feature: string, index: number) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {feature}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 pt-4 border-t">
          <Button className="flex items-center gap-2">
            <ArrowUpRight className="h-4 w-4" />
            Upgrade Plan
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Renew Subscription
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Billing Details
          </Button>
        </div>

        {/* Status Banner */}
        {getDaysUntilRenewal() <= 30 && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <p className="text-sm text-amber-800">
              <strong>Renewal Reminder:</strong> Your subscription expires in {getDaysUntilRenewal()} days. 
              Renew now to avoid service interruption.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};