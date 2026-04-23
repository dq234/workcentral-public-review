import React from 'react';
import { cn } from '@/lib/utils';
import { MessageCircle, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SupportCTAProps {
  contextLabel?: string;
  prefilledMessage?: string;
  routeSource?: string;
  variant?: 'default' | 'compact' | 'buttons' | 'inline';
  showWhatsApp?: boolean;
  showPhone?: boolean;
  showEmail?: boolean;
  className?: string;
}

// Workcentral primary contact - from memory/features/marketing/whatsapp-integration-standard
const WHATSAPP_NUMBER = '2349162157000';
const PHONE_NUMBER = '+234 916 215 7000';
const EMAIL = 'hello@workcentral.ng';

// UX-JOURNEY: shared | meeting_room | private_office | virtual_office
// Added: SupportCTA - no dead ends, always provides help options

export const SupportCTA: React.FC<SupportCTAProps> = ({
  contextLabel,
  prefilledMessage,
  routeSource,
  variant = 'default',
  showWhatsApp = true,
  showPhone = true,
  showEmail = true,
  className
}) => {
  const getWhatsAppUrl = () => {
    let message = prefilledMessage || 'Hi, I need help with WorkCentral services.';
    if (contextLabel) {
      message = `Hi, I need help with ${contextLabel}.`;
    }
    if (routeSource) {
      message += ` (from: ${routeSource})`;
    }
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  const channels = [
    ...(showWhatsApp ? [{
      id: 'whatsapp',
      label: 'WhatsApp',
      icon: MessageCircle,
      href: getWhatsAppUrl(),
      color: 'bg-[#25D366] hover:bg-[#20BD5A] text-white',
      external: true
    }] : []),
    ...(showPhone ? [{
      id: 'phone',
      label: 'Call',
      icon: Phone,
      href: `tel:${PHONE_NUMBER.replace(/\s/g, '')}`,
      color: 'bg-primary hover:bg-primary/90 text-primary-foreground',
      external: false
    }] : []),
    ...(showEmail ? [{
      id: 'email',
      label: 'Email',
      icon: Mail,
      href: `mailto:${EMAIL}`,
      color: 'bg-secondary hover:bg-secondary/90 text-secondary-foreground',
      external: false
    }] : [])
  ];

  if (variant === 'inline') {
    return (
      <div className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}>
        <span>Need help?</span>
        {channels.map((channel, index) => (
          <React.Fragment key={channel.id}>
            <a
              href={channel.href}
              target={channel.external ? '_blank' : undefined}
              rel={channel.external ? 'noopener noreferrer' : undefined}
              className="text-primary hover:underline"
            >
              {channel.label}
            </a>
            {index < channels.length - 1 && <span>•</span>}
          </React.Fragment>
        ))}
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        {channels.map(channel => (
          <Button
            key={channel.id}
            size="sm"
            variant="outline"
            asChild
          >
            <a
              href={channel.href}
              target={channel.external ? '_blank' : undefined}
              rel={channel.external ? 'noopener noreferrer' : undefined}
            >
              <channel.icon className="h-4 w-4 mr-1" />
              {channel.label}
            </a>
          </Button>
        ))}
      </div>
    );
  }

  if (variant === 'buttons') {
    return (
      <div className={cn("flex flex-col sm:flex-row gap-2", className)}>
        {channels.map(channel => (
          <Button
            key={channel.id}
            className={channel.color}
            asChild
          >
            <a
              href={channel.href}
              target={channel.external ? '_blank' : undefined}
              rel={channel.external ? 'noopener noreferrer' : undefined}
            >
              <channel.icon className="h-4 w-4 mr-2" />
              {channel.label}
            </a>
          </Button>
        ))}
      </div>
    );
  }

  // Default - card style
  return (
    <div className={cn(
      "p-4 rounded-lg bg-muted/50 border border-border/50",
      className
    )}>
      <p className="text-sm font-medium mb-3">Need help? We're here for you.</p>
      <div className="flex flex-wrap gap-2">
        {channels.map(channel => (
          <Button
            key={channel.id}
            size="sm"
            variant="outline"
            asChild
          >
            <a
              href={channel.href}
              target={channel.external ? '_blank' : undefined}
              rel={channel.external ? 'noopener noreferrer' : undefined}
              className="gap-1.5"
            >
              <channel.icon className="h-4 w-4" />
              {channel.label}
            </a>
          </Button>
        ))}
      </div>
    </div>
  );
};

export default SupportCTA;
