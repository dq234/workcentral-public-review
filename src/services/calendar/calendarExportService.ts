
import { supabase } from '@/integrations/supabase/client';

export interface CalendarEvent {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  organizer?: {
    name: string;
    email: string;
  };
}

export class CalendarExportService {
  static async exportToICS(bookingId: string, event: CalendarEvent): Promise<string> {
    try {
      const icsContent = this.generateICSContent(event);
      
      // Record the export
      await this.recordExport(bookingId, 'ics', { event });
      
      return icsContent;
    } catch (error) {
      console.error('Error exporting to ICS:', error);
      throw error;
    }
  }

  static async exportToGoogleCalendar(bookingId: string, event: CalendarEvent): Promise<string> {
    try {
      const googleCalendarUrl = this.generateGoogleCalendarUrl(event);
      
      // Record the export
      await this.recordExport(bookingId, 'google', { event, url: googleCalendarUrl });
      
      return googleCalendarUrl;
    } catch (error) {
      console.error('Error exporting to Google Calendar:', error);
      throw error;
    }
  }

  static async exportToOutlook(bookingId: string, event: CalendarEvent): Promise<string> {
    try {
      const outlookUrl = this.generateOutlookUrl(event);
      
      // Record the export
      await this.recordExport(bookingId, 'outlook', { event, url: outlookUrl });
      
      return outlookUrl;
    } catch (error) {
      console.error('Error exporting to Outlook:', error);
      throw error;
    }
  }

  private static generateICSContent(event: CalendarEvent): string {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);
    
    const formatDate = (date: Date): string => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//WorkCentral//Booking System//EN',
      'BEGIN:VEVENT',
      `UID:${Date.now()}@workcentral.io`,
      `DTSTART:${formatDate(startDate)}`,
      `DTEND:${formatDate(endDate)}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
      `LOCATION:${event.location}`,
      event.organizer ? `ORGANIZER;CN=${event.organizer.name}:mailto:${event.organizer.email}` : '',
      `DTSTAMP:${formatDate(new Date())}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].filter(line => line !== '').join('\r\n');

    return icsContent;
  }

  private static generateGoogleCalendarUrl(event: CalendarEvent): string {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);
    
    const formatGoogleDate = (date: Date): string => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: event.title,
      dates: `${formatGoogleDate(startDate)}/${formatGoogleDate(endDate)}`,
      details: event.description,
      location: event.location,
      sf: 'true',
      output: 'xml'
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  private static generateOutlookUrl(event: CalendarEvent): string {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);
    
    const formatOutlookDate = (date: Date): string => {
      return date.toISOString();
    };

    const params = new URLSearchParams({
      subject: event.title,
      startdt: formatOutlookDate(startDate),
      enddt: formatOutlookDate(endDate),
      body: event.description,
      location: event.location,
      path: '/calendar/action/compose'
    });

    return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
  }

  private static async recordExport(
    bookingId: string, 
    exportType: 'ics' | 'google' | 'outlook', 
    exportData: any
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('calendar_exports')
        .insert({
          booking_id: bookingId,
          export_type: exportType,
          export_data: exportData
        });

      if (error) {
        console.error('Error recording calendar export:', error);
      }
    } catch (error) {
      console.error('Calendar export recording error:', error);
    }
  }

  static downloadICSFile(icsContent: string, filename: string): void {
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }
}
