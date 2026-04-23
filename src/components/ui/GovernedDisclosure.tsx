import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Mail } from 'lucide-react';
import { copy } from '@/lib/ux/copy';
import { CONTACT_INFO } from '@/config/contact';

interface GovernedDisclosureProps {
  /** The icon to display — pass a Lucide component */
  icon: React.ElementType;
  /** Module name for context */
  moduleName: string;
  /** Whether the feature is in active development vs gated early access */
  variant?: 'progressive' | 'earlyAccess';
}

/**
 * Governed feature disclosure block — replaces all raw "coming soon / Phase X" stubs.
 * Copy is sourced from workcentralPromptSpine.ts via copy() helper.
 */
export const GovernedDisclosure: React.FC<GovernedDisclosureProps> = ({
  icon: Icon,
  moduleName,
  variant = 'progressive',
}) => {
  const title = variant === 'earlyAccess'
    ? copy('featureDisclosure.earlyAccess.title')
    : copy('featureDisclosure.progressiveRollout.title');

  const body = variant === 'earlyAccess'
    ? copy('featureDisclosure.earlyAccess.body')
    : copy('featureDisclosure.progressiveRollout.bodyB');

  return (
    <div className="text-center py-12">
      <Icon className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
      <h3 className="text-lg font-semibold mb-2">{moduleName}</h3>
      <Badge variant="secondary" className="mb-3">
        <Sparkles className="h-3 w-3 mr-1" />
        {title}
      </Badge>
      <p className="text-muted-foreground max-w-md mx-auto mb-6">{body}</p>
      <div className="flex items-center justify-center gap-3">
        <Button
          variant="default"
          size="sm"
          onClick={() => window.location.href = `mailto:${CONTACT_INFO.email.sales}?subject=Early Access: ${moduleName}`}
        >
          <Sparkles className="h-4 w-4 mr-2" />
          Request Early Access
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.location.href = `mailto:${CONTACT_INFO.email.support}?subject=Support: ${moduleName}`}
        >
          <Mail className="h-4 w-4 mr-2" />
          Contact Support
        </Button>
      </div>
    </div>
  );
};
