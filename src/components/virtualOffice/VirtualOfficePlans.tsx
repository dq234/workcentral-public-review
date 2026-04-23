
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, MapPin, Mail, Phone } from 'lucide-react';
import { VirtualOfficeService as VirtualOfficeServiceType } from '@/types/business-platform';
import { VirtualOfficeService } from '@/services/workspace/virtualOffice/VirtualOfficeService';
import { toast } from 'sonner';

interface VirtualOfficePlansProps {
  onSelectPlan: (plan: VirtualOfficeServiceType) => void;
}

export const VirtualOfficePlans: React.FC<VirtualOfficePlansProps> = ({ onSelectPlan }) => {
  const [plans, setPlans] = useState<VirtualOfficeServiceType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const availablePlans = await VirtualOfficeService.getAvailablePlans();
        setPlans(availablePlans);
      } catch (error) {
        console.error('Error loading virtual office plans:', error);
        toast.error('Failed to load virtual office plans');
      } finally {
        setLoading(false);
      }
    };

    loadPlans();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-8">
        <p>Loading virtual office plans...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Choose Your Virtual Office Plan</h2>
        <p className="text-muted-foreground">
          Professional business address and services to establish your presence
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.map((plan) => (
          <Card key={plan.id} className="relative">
            {plan.id === 'vo-premium' && (
              <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-primary">
                Most Popular
              </Badge>
            )}
            
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {plan.name}
                <span className="text-2xl font-bold">
                  ₦{plan.pricing.base_price.toLocaleString()}
                  <span className="text-sm font-normal text-muted-foreground">/month</span>
                </span>
              </CardTitle>
              <p className="text-muted-foreground">{plan.description}</p>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span className="text-sm">Business Address</span>
                </div>
                <p className="text-xs text-muted-foreground ml-6">
                  {plan.address_details?.street_address || plan.location.address}, {plan.address_details?.city || plan.location.city}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Included Features:</h4>
                <ul className="space-y-1">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-green-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Mail Services:
                </h4>
                <ul className="space-y-1">
                  {plan.included_services?.mail_services?.map((service, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-green-500" />
                      {service.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </li>
                  )) || [
                    <li key={0} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-green-500" />
                      Mail Receiving
                    </li>
                  ]}
                </ul>
              </div>

              {plan.included_services?.phone_services && (
                <div className="space-y-2">
                  <h4 className="font-medium flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Phone Services:
                  </h4>
                  <ul className="space-y-1">
                    {plan.included_services.phone_services.map((service, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-green-500" />
                        {service.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {plan.pricing.setup_fee && plan.pricing.setup_fee > 0 && (
                <p className="text-sm text-muted-foreground">
                  One-time setup fee: ₦{plan.pricing.setup_fee.toLocaleString()}
                </p>
              )}

              <Button 
                onClick={() => onSelectPlan(plan)} 
                className="w-full"
                variant={plan.id === 'vo-premium' ? 'default' : 'outline'}
              >
                Select {plan.name}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
