import { CalendarReadyData } from '@/components/booking/BookingConfirmation';

/**
 * Generate an ICS (iCalendar) file string from booking data.
 */
export const generateICSContent = (
  bookingId: string,
  data: CalendarReadyData
): string => {
  const formatICSDate = (isoStr: string): string => {
    // Convert to YYYYMMDDTHHMMSS format (local time)
    const d = new Date(isoStr);
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  };

  const now = formatICSDate(new Date().toISOString());
  const dtStart = formatICSDate(data.start_at);
  const dtEnd = formatICSDate(data.end_at);
  const location = [data.resource_name, data.location_name, data.location_address]
    .filter(Boolean)
    .join(', ');
  const summary = `Booking: ${data.resource_name}`;
  const description = `Duration: ${data.duration}\\nAttendees: ${data.attendees}\\nRef: ${bookingId}`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bizavest//Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${bookingId}@bizavest.com`,
    `DTSTAMP:${now}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
};

/**
 * Trigger browser download of an ICS file.
 */
export const downloadICSFile = (bookingId: string, data: CalendarReadyData): void => {
  const content = generateICSContent(bookingId, data);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `booking-${bookingId.slice(0, 8)}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
