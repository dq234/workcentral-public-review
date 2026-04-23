import React from 'react';
import { cn } from '@/lib/utils';
import { TrustPack } from '@/components/ux/TrustPack';
import { NextStepsPanel, NextStep } from '@/components/ux/NextStepsPanel';
import { SupportCTA } from '@/components/ux/SupportCTA';

type JourneyType = 'meeting_room' | 'private_office' | 'virtual_office';

interface JourneyTrustBlockProps {
  journey: JourneyType;
  className?: string;
}

// UX-JOURNEY: meeting_room | private_office | virtual_office
// Added: JourneyTrustBlock - builds trust with social proof + next steps + support

const JOURNEY_STEPS: Record<JourneyType, NextStep[]> = {
  meeting_room: [
    { id: '1', label: 'Choose your room', status: 'current', estimatedTime: '2 min' },
    { id: '2', label: 'Select date & time', status: 'upcoming', estimatedTime: '1 min' },
    { id: '3', label: 'Add extras & pay', status: 'upcoming', estimatedTime: '2 min' },
    { id: '4', label: 'Receive confirmation', status: 'upcoming', description: 'Instant booking confirmation via email' }
  ],
  private_office: [
    { id: '1', label: 'Browse available suites', status: 'current', estimatedTime: '5 min' },
    { id: '2', label: 'Schedule a tour', status: 'upcoming', description: 'Visit in person or virtual' },
    { id: '3', label: 'Submit application', status: 'upcoming', estimatedTime: '10 min' },
    { id: '4', label: 'Review & sign lease', status: 'upcoming', description: 'E-sign available' },
    { id: '5', label: 'Move in', status: 'upcoming', description: 'Typically 3-5 business days' }
  ],
  virtual_office: [
    { id: '1', label: 'Choose your plan', status: 'current', estimatedTime: '3 min' },
    { id: '2', label: 'Complete payment', status: 'upcoming', estimatedTime: '2 min' },
    { id: '3', label: 'Upload documents', status: 'upcoming', description: 'For verification' },
    { id: '4', label: 'Address activated', status: 'upcoming', description: 'Within 24 hours' }
  ]
};

const JOURNEY_CONTEXT: Record<JourneyType, string> = {
  meeting_room: 'meeting room booking',
  private_office: 'private office leasing',
  virtual_office: 'virtual office subscription'
};

export const JourneyTrustBlock: React.FC<JourneyTrustBlockProps> = ({
  journey,
  className
}) => {
  return (
    <section className={cn("py-12 bg-muted/30", className)}>
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Trust Pack */}
          <TrustPack variant="default" />
          
          {/* Next Steps Panel */}
          <NextStepsPanel
            title="How it works"
            steps={JOURNEY_STEPS[journey]}
            variant="timeline"
          />
          
          {/* Support CTA */}
          <SupportCTA
            contextLabel={JOURNEY_CONTEXT[journey]}
            routeSource={`/services/${journey.replace('_', '-')}`}
          />
        </div>
      </div>
    </section>
  );
};

export default JourneyTrustBlock;
