import React from 'react';
import { cn } from '@/lib/utils';
import { Star, Shield, CheckCircle, MessageCircle, Headphones } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface TrustPackProps {
  showRating?: boolean;
  showSecurity?: boolean;
  showSupport?: boolean;
  variant?: 'default' | 'compact' | 'inline';
  className?: string;
}

// UX-JOURNEY: shared | meeting_room | private_office | virtual_office
// Added: TrustPack - builds trust with social proof + security + support availability

export const TrustPack: React.FC<TrustPackProps> = ({
  showRating = true,
  showSecurity = true,
  showSupport = true,
  variant = 'default',
  className
}) => {
  const items = [
    ...(showRating ? [{
      icon: Star,
      label: '4.8/5 on Google',
      description: 'Trusted by 500+ businesses',
      color: 'text-amber-500'
    }] : []),
    ...(showSecurity ? [{
      icon: Shield,
      label: 'Secure Payments',
      description: 'SSL encrypted • Paystack verified',
      color: 'text-green-500'
    }] : []),
    ...(showSupport ? [{
      icon: Headphones,
      label: 'Support Available',
      description: 'WhatsApp • Call • Email',
      color: 'text-primary'
    }] : [])
  ];

  if (variant === 'inline') {
    return (
      <div className={cn("flex items-center gap-4 flex-wrap", className)}>
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <item.icon className={cn("h-4 w-4", item.color)} />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={cn("flex items-center gap-3 flex-wrap", className)}>
        {items.map((item, index) => (
          <Badge key={index} variant="secondary" className="gap-1.5 py-1 px-2">
            <item.icon className={cn("h-3.5 w-3.5", item.color)} />
            <span className="text-xs">{item.label}</span>
          </Badge>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("grid gap-4 md:grid-cols-3", className)}>
      {items.map((item, index) => (
        <div 
          key={index} 
          className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border/50"
        >
          <div className={cn("p-2 rounded-full bg-background", item.color)}>
            <item.icon className="h-5 w-5" />
          </div>
          <div>
            <p className="font-medium text-sm">{item.label}</p>
            <p className="text-xs text-muted-foreground">{item.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TrustPack;
