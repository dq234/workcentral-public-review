import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  MapPin, 
  Mail, 
  Phone, 
  Users, 
  Video, 
  HardDrive, 
  Headphones,
  Star,
  Check,
  PhoneCall
} from 'lucide-react';
import { VOEntitlement } from '@/hooks/billing/useVOSubscription';

interface VOEntitlementsListProps {
  entitlements: VOEntitlement[];
  loading?: boolean;
}

const entitlementConfig: Record<string, { 
  label: string; 
  icon: React.ReactNode; 
  description?: (value: any) => string;
}> = {
  business_address: { 
    label: 'Business Address', 
    icon: <MapPin className="h-4 w-4" />,
    description: () => 'Prestigious Lagos business address'
  },
  mail_handling: { 
    label: 'Mail Handling', 
    icon: <Mail className="h-4 w-4" />,
    description: (value) => {
      const levels: Record<string, string> = {
        notification: 'Email notifications for received mail',
        forwarding: 'Mail forwarding included',
        priority: 'Priority handling with courier'
      };
      return levels[value] || 'Mail handling included';
    }
  },
  meeting_room_hours: { 
    label: 'Meeting Room', 
    icon: <Video className="h-4 w-4" />,
    description: (value) => `${value} hours per month`
  },
  addon_meeting_hours: { 
    label: 'Additional Meeting Hours', 
    icon: <Video className="h-4 w-4" />,
    description: (value) => `${value} extra hours per month`
  },
  digital_storage_gb: { 
    label: 'Digital Storage', 
    icon: <HardDrive className="h-4 w-4" />,
    description: (value) => `${value} GB cloud storage`
  },
  phone_number: { 
    label: 'Dedicated Phone', 
    icon: <Phone className="h-4 w-4" />,
    description: () => 'Local Lagos phone number'
  },
  phone_extensions: { 
    label: 'Phone Extensions', 
    icon: <Phone className="h-4 w-4" />,
    description: () => 'Phone number with extensions'
  },
  call_forwarding: { 
    label: 'Call Forwarding', 
    icon: <PhoneCall className="h-4 w-4" />,
    description: () => 'Calls forwarded to your number'
  },
  reception_services: { 
    label: 'Reception Services', 
    icon: <Headphones className="h-4 w-4" />,
    description: (value) => value === 'extended_hours' ? 'Extended hours coverage' : 'Business hours'
  },
  additional_phone_line: { 
    label: 'Additional Phone Line', 
    icon: <Phone className="h-4 w-4" />,
    description: () => 'Extra dedicated line'
  },
  software_access: { 
    label: 'Business Software', 
    icon: <Star className="h-4 w-4" />,
    description: () => 'Full platform access'
  },
  priority_support: { 
    label: 'Priority Support', 
    icon: <Headphones className="h-4 w-4" />,
    description: () => 'Priority customer support'
  }
};

export const VOEntitlementsList: React.FC<VOEntitlementsListProps> = ({ entitlements, loading }) => {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Entitlements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-14 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (entitlements.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Entitlements</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-6">
            Subscribe to a plan to see your entitlements here.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Group entitlements by source
  const planEntitlements = entitlements.filter(e => e.source === 'plan');
  const addonEntitlements = entitlements.filter(e => e.source === 'addon');

  const renderEntitlement = (ent: VOEntitlement) => {
    const config = entitlementConfig[ent.key] || { 
      label: ent.key.replace(/_/g, ' '), 
      icon: <Check className="h-4 w-4" /> 
    };

    const hasUsage = ent.limit && typeof ent.used === 'number';
    const usagePercent = hasUsage ? (ent.used! / ent.limit!) * 100 : 0;

    return (
      <div
        key={ent.id}
        className="flex items-center justify-between p-3 border rounded-lg"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            {config.icon}
          </div>
          <div>
            <p className="font-medium">{config.label}</p>
            <p className="text-sm text-muted-foreground">
              {'description' in config && config.description ? config.description(ent.value) : String(ent.value)}
            </p>
          </div>
        </div>

        <div className="text-right">
          {ent.type === 'boolean' && (
            <Badge variant="default" className="bg-green-600">
              <Check className="h-3 w-3 mr-1" />
              Active
            </Badge>
          )}
          
          {hasUsage && (
            <div className="w-24">
              <div className="flex justify-between text-xs mb-1">
                <span>{ent.used}/{ent.limit}</span>
                <span className="text-muted-foreground">{ent.resetPeriod}</span>
              </div>
              <Progress value={usagePercent} className="h-2" />
            </div>
          )}
          
          {!hasUsage && ent.type === 'number' && (
            <Badge variant="secondary">{ent.value}</Badge>
          )}
        </div>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Entitlements</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Plan Entitlements */}
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-2">Plan Features</h4>
          <div className="space-y-2">
            {planEntitlements.map(renderEntitlement)}
          </div>
        </div>

        {/* Add-on Entitlements */}
        {addonEntitlements.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Add-ons</h4>
            <div className="space-y-2">
              {addonEntitlements.map(renderEntitlement)}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default VOEntitlementsList;
