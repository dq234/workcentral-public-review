import React from 'react';
import { Button } from '@/components/ui/button';
import { Calendar, Download, ExternalLink } from 'lucide-react';
import { CalendarReadyData } from './BookingConfirmation';
import { downloadICSFile } from '@/utils/generateICS';

interface BookingConfirmationActionsProps {
  bookingId: string;
  calendarData: CalendarReadyData;
}

export const BookingConfirmationActions: React.FC<BookingConfirmationActionsProps> = ({
  bookingId,
  calendarData
}) => {
  const buildGoogleCalendarUrl = (): string => {
    const start = new Date(calendarData.start_at);
    const end = new Date(calendarData.end_at);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const location = [calendarData.resource_name, calendarData.location_name, calendarData.location_address]
      .filter(Boolean)
      .join(', ');

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `Booking: ${calendarData.resource_name}`,
      dates: `${fmt(start)}/${fmt(end)}`,
      details: `Duration: ${calendarData.duration}\nAttendees: ${calendarData.attendees}\nRef: ${bookingId}`,
      location,
      sf: 'true',
      output: 'xml'
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const buildOutlookUrl = (): string => {
    const start = new Date(calendarData.start_at);
    const end = new Date(calendarData.end_at);
    const location = [calendarData.resource_name, calendarData.location_name, calendarData.location_address]
      .filter(Boolean)
      .join(', ');

    const params = new URLSearchParams({
      subject: `Booking: ${calendarData.resource_name}`,
      startdt: start.toISOString(),
      enddt: end.toISOString(),
      body: `Duration: ${calendarData.duration}\nAttendees: ${calendarData.attendees}\nRef: ${bookingId}`,
      location,
      path: '/calendar/action/compose'
    });

    return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => window.open(buildGoogleCalendarUrl(), '_blank')}
      >
        <Calendar className="h-4 w-4 mr-2" />
        Google Calendar
        <ExternalLink className="h-3 w-3 ml-1 opacity-60" />
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => window.open(buildOutlookUrl(), '_blank')}
      >
        <Calendar className="h-4 w-4 mr-2" />
        Outlook
        <ExternalLink className="h-3 w-3 ml-1 opacity-60" />
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => downloadICSFile(bookingId, calendarData)}
      >
        <Download className="h-4 w-4 mr-2" />
        Download .ics
      </Button>
    </div>
  );
};
