import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Mail } from 'lucide-react';
import { copy } from '@/lib/ux/copy';
import { CONTACT_INFO } from '@/config/contact';

interface FeatureUnavailablePanelProps {
  feature: string;
  icon?: React.ElementType;
  variant?: 'progressive' | 'earlyAccess' | 'enhancement';
}

/**
 * FeatureUnavailablePanel — governed fallback for unavailable features.
 * Replaces all raw placeholder stubs with Prompt Spine copy.
 */
const FeatureUnavailablePanel: React.FC<FeatureUnavailablePanelProps> = ({
  feature,
  icon: Icon,
  variant = 'progressive',
}) => {
  const title = variant === 'earlyAccess'
    ? copy('featureDisclosure.earlyAccess.title')
    : variant === 'enhancement'
    ? copy('featureDisclosure.enhancementNotice.title')
    : copy('featureDisclosure.progressiveRollout.title');

  const body = variant === 'earlyAccess'
    ? copy('featureDisclosure.earlyAccess.body')
    : variant === 'enhancement'
    ? copy('featureDisclosure.enhancementNotice.body')
    : copy('featureDisclosure.progressiveRollout.bodyA');

  return (
    <Card className="py-12">
      <CardContent className="flex flex-col items-center justify-center text-center">
        {Icon && <Icon className="h-14 w-14 mx-auto mb-4 text-muted-foreground" />}
        <h3 className="text-lg font-semibold mb-2">{feature}</h3>
        <Badge variant="secondary" className="mb-3">
          <Sparkles className="h-3 w-3 mr-1" />
          {title}
        </Badge>
        <p className="text-muted-foreground max-w-md mx-auto mb-6">{body}</p>
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="default"
            size="sm"
            onClick={() => window.location.href = `mailto:${CONTACT_INFO.email.sales}?subject=Early Access: ${feature}`}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Request Early Access
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.href = `mailto:${CONTACT_INFO.email.support}?subject=Support: ${feature}`}
          >
            <Mail className="h-4 w-4 mr-2" />
            Contact Support
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default FeatureUnavailablePanel;
