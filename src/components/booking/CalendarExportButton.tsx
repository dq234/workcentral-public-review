
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Calendar, Download, ExternalLink } from 'lucide-react';
import { CalendarExportService, CalendarEvent } from '@/services/calendar/calendarExportService';
import { toast } from 'sonner';

interface CalendarExportButtonProps {
  bookingId: string;
  event: CalendarEvent;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'lg' | 'icon' | 'default';
}

export const CalendarExportButton: React.FC<CalendarExportButtonProps> = ({
  bookingId,
  event,
  variant = 'outline',
  size = 'sm'
}) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleICSExport = async () => {
    setIsExporting(true);
    try {
      const icsContent = await CalendarExportService.exportToICS(bookingId, event);
      const filename = `booking-${bookingId.slice(-8)}.ics`;
      CalendarExportService.downloadICSFile(icsContent, filename);
      toast.success('Calendar event downloaded successfully');
    } catch (error) {
      toast.error('Failed to export calendar event');
    } finally {
      setIsExporting(false);
    }
  };

  const handleGoogleCalendarExport = async () => {
    setIsExporting(true);
    try {
      const url = await CalendarExportService.exportToGoogleCalendar(bookingId, event);
      window.open(url, '_blank');
      toast.success('Opening Google Calendar...');
    } catch (error) {
      toast.error('Failed to export to Google Calendar');
    } finally {
      setIsExporting(false);
    }
  };

  const handleOutlookExport = async () => {
    setIsExporting(true);
    try {
      const url = await CalendarExportService.exportToOutlook(bookingId, event);
      window.open(url, '_blank');
      toast.success('Opening Outlook Calendar...');
    } catch (error) {
      toast.error('Failed to export to Outlook');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant={variant} 
          size={size} 
          disabled={isExporting}
          className="gap-2"
        >
          <Calendar className="w-4 h-4" />
          Add to Calendar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleGoogleCalendarExport}>
          <ExternalLink className="w-4 h-4 mr-2" />
          Google Calendar
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleOutlookExport}>
          <ExternalLink className="w-4 h-4 mr-2" />
          Outlook Calendar
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleICSExport}>
          <Download className="w-4 h-4 mr-2" />
          Download (.ics)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
