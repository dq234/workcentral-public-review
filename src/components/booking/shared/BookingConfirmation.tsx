// UX-JOURNEY: meeting_room
// Added: PortalVariantHeader, OnboardingChecklist, useJourneyOnboarding

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Calendar, Clock, MapPin, Users, Mail } from 'lucide-react';
import { UnifiedBookingResponse } from '@/types/booking';
import { PortalVariantHeader } from '@/components/portal/PortalVariantHeader';
import { OnboardingChecklist, type ChecklistItem } from '@/components/onboarding/OnboardingChecklist';
import { useJourneyOnboarding } from '@/hooks/onboarding/useJourneyOnboarding';

interface BookingConfirmationProps {
  booking: UnifiedBookingResponse;
  onNewBooking?: () => void;
  onViewDashboard?: () => void;
}

// Meeting room checklist items (minimal, non-blocking)
const meetingChecklistItems = [
  { id: "invite", title: "Invite attendees", description: "Send the calendar invite or meeting details.", required: true },
  { id: "arrival", title: "Review arrival instructions", description: "Know reception, parking, and check-in steps.", required: true },
  { id: "addons", title: "Confirm add-ons", description: "Catering, projector, extra chairs—verify before arrival.", required: false },
  { id: "support", title: "Save support contact", description: "Keep WhatsApp/phone handy for quick help.", required: false },
];

export const BookingConfirmation: React.FC<BookingConfirmationProps> = ({
  booking,
  onNewBooking,
  onViewDashboard
}) => {
  // Initialize journey onboarding for meeting rooms
  const resourceId = booking?.id || booking?.booking_reference || undefined;
  
  const meetingOnboarding = useJourneyOnboarding({
    variant: "meeting_room",
    userId: undefined, // Guest context
    workspaceId: undefined,
    resourceId,
    items: meetingChecklistItems,
  });

  // Transform items for OnboardingChecklist format (label + status instead of title + completed)
  const checklistItems: ChecklistItem[] = meetingOnboarding.items.map(item => ({
    id: item.id,
    label: item.title,
    description: item.description,
    status: item.completed ? 'complete' : 'pending',
    optional: item.required === false,
    onAction: () => meetingOnboarding.toggleCompleted(item.id),
    actionLabel: item.completed ? 'Done' : 'Mark done',
  }));

  return (
    <div className="space-y-6">
      {/* UX-JOURNEY: meeting_room - Portal Variant Header */}
      <PortalVariantHeader
        variant="transient"
        title="Booking Confirmed"
        subtitle="Here's what to do next to ensure a smooth visit."
      />

      {/* UX-JOURNEY: meeting_room - Onboarding Checklist */}
      {!meetingOnboarding.dismissed && (
        <OnboardingChecklist
          variant="meeting_room"
          items={checklistItems}
          compact
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Booking Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium">{booking.service?.name}</p>
              <p className="text-sm text-muted-foreground">{booking.service?.location}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium">Date</p>
              <p className="text-sm text-muted-foreground">
                {booking.booking_details.start_date}
              </p>
            </div>
          </div>

          {booking.booking_details.start_time && (
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Time</p>
                <p className="text-sm text-muted-foreground">
                  {booking.booking_details.start_time} - {booking.booking_details.end_time || 'TBD'}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium">Attendees</p>
              <p className="text-sm text-muted-foreground">
                {booking.booking_details.attendees || 1} people
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium">Contact</p>
              <p className="text-sm text-muted-foreground">
                {booking.booking_details.contact_info.name} ({booking.booking_details.contact_info.email})
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        {onViewDashboard && (
          <Button onClick={onViewDashboard} className="flex-1">
            View Dashboard
          </Button>
        )}
        {onNewBooking && (
          <Button variant="outline" onClick={onNewBooking} className="flex-1">
            Book Another Space
          </Button>
        )}
      </div>
    </div>
  );
};
