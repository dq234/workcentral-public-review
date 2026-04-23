import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useResourceAvailability } from '@/hooks/useResourceAvailability';
import { useLocationClosedDays } from '@/hooks/useLocationClosedDays';
import { TimeSlotPicker } from './TimeSlotPicker';
import { useTranslation } from 'react-i18next';

interface AvailabilityCalendarProps {
  resourceId: string;
  onDateTimeSelect: (date: Date, startTime: string | null, endTime: string | null) => void;
  isHourly?: boolean;
  selectedDate?: Date;
  selectedStartTime?: string | null;
  selectedEndTime?: string | null;
  onDateJump?: (date: Date) => void;
  durationMinutes?: number;
}

export const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  resourceId,
  onDateTimeSelect,
  isHourly = true,
  selectedDate,
  selectedStartTime = null,
  selectedEndTime = null,
  onDateJump,
  durationMinutes = 60
}) => {
  const { t } = useTranslation();
  const [viewMonth, setViewMonth] = useState<Date>(new Date());
  const { getDayAvailability, loading } = useResourceAvailability(resourceId, viewMonth);
  const { closedDays } = useLocationClosedDays(resourceId);

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    if (isHourly) {
      onDateTimeSelect(date, null, null);
    } else {
      onDateTimeSelect(date, null, null);
    }
  };

  const handleTimeSelect = (startTime: string, endTime: string) => {
    if (selectedDate) {
      onDateTimeSelect(selectedDate, startTime, endTime);
    }
  };

  const toLocalDateStr = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  const modifiers = {
    fullyBooked: (date: Date) => {
      return getDayAvailability(toLocalDateStr(date)).status === 'fully-booked';
    },
    partiallyBooked: (date: Date) => {
      return getDayAvailability(toLocalDateStr(date)).status === 'partially-booked';
    }
  };

  const modifiersClassNames = {
    fullyBooked: 'bg-destructive/15 text-destructive line-through',
    partiallyBooked: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <CalendarIcon className="h-5 w-5 text-primary" />
            {t('booking.select_date')}
          </CardTitle>
          <div className="flex flex-wrap gap-2 text-xs mt-2">
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              {t('booking.available')}
            </Badge>
            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
              {t('booking.partial')}
            </Badge>
            <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
              {t('booking.full')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="px-2 sm:px-6">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            onMonthChange={setViewMonth}
            disabled={(date) => date < today || closedDays.has(date.getDay())}
            modifiers={modifiers}
            modifiersClassNames={modifiersClassNames}
            className={cn("p-2 sm:p-3 pointer-events-auto w-full")}
          />
        </CardContent>
      </Card>

      {isHourly && selectedDate && (
        <TimeSlotPicker
          resourceId={resourceId}
          selectedDate={selectedDate}
          selectedStartTime={selectedStartTime}
          selectedEndTime={selectedEndTime}
          onTimeSelect={handleTimeSelect}
          durationMinutes={durationMinutes}
          onDateJump={(date) => {
            // Jump the calendar to this date and select it
            setViewMonth(date);
            handleDateSelect(date);
            onDateJump?.(date);
          }}
        />
      )}
    </div>
  );
};
