import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Video, Phone, MapPin, User } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday } from 'date-fns';
import { RecruitmentInterview } from '@/hooks/recruitment/useRecruitmentInterviews';
import { cn } from '@/lib/utils';

interface InterviewCalendarProps {
  interviews: RecruitmentInterview[];
  onSelectDate: (date: Date) => void;
  onSelectInterview: (interview: RecruitmentInterview) => void;
}

const InterviewCalendar: React.FC<InterviewCalendarProps> = ({
  interviews,
  onSelectDate,
  onSelectInterview
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Pad with days from previous month
  const startDay = monthStart.getDay();
  const paddedDays = Array(startDay).fill(null).concat(days);

  const getInterviewsForDate = (date: Date) => {
    return interviews.filter(i => 
      isSameDay(new Date(i.scheduled_date), date)
    );
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    onSelectDate(date);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="h-3 w-3" />;
      case 'phone': return <Phone className="h-3 w-3" />;
      case 'in-person': return <MapPin className="h-3 w-3" />;
      default: return <User className="h-3 w-3" />;
    }
  };

  const selectedDateInterviews = selectedDate ? getInterviewsForDate(selectedDate) : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle>{format(currentMonth, 'MMMM yyyy')}</CardTitle>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentMonth(new Date())}
              >
                Today
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="bg-muted p-2 text-center text-sm font-medium">
                {day}
              </div>
            ))}
            {paddedDays.map((day, idx) => {
              if (!day) {
                return <div key={`empty-${idx}`} className="bg-background p-2 min-h-[80px]" />;
              }

              const dayInterviews = getInterviewsForDate(day);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const isTodayDate = isToday(day);

              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "bg-background p-2 min-h-[80px] cursor-pointer transition-colors hover:bg-accent/50",
                    !isSameMonth(day, currentMonth) && "text-muted-foreground",
                    isSelected && "bg-accent",
                    isTodayDate && "ring-2 ring-primary ring-inset"
                  )}
                  onClick={() => handleDateClick(day)}
                >
                  <div className={cn(
                    "text-sm font-medium mb-1",
                    isTodayDate && "text-primary"
                  )}>
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-1">
                    {dayInterviews.slice(0, 2).map(interview => (
                      <div
                        key={interview.id}
                        className={cn(
                          "text-xs p-1 rounded truncate flex items-center gap-1",
                          interview.status === 'scheduled' && "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
                          interview.status === 'completed' && "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
                          interview.status === 'cancelled' && "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                        )}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectInterview(interview);
                        }}
                      >
                        {getTypeIcon(interview.interview_type)}
                        <span className="truncate">
                          {interview.candidate?.first_name} {interview.candidate?.last_name?.charAt(0)}.
                        </span>
                      </div>
                    ))}
                    {dayInterviews.length > 2 && (
                      <div className="text-xs text-muted-foreground text-center">
                        +{dayInterviews.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {selectedDate 
              ? format(selectedDate, 'EEEE, MMMM d')
              : 'Select a date'
            }
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!selectedDate ? (
            <p className="text-muted-foreground text-sm">
              Click on a date to view scheduled interviews
            </p>
          ) : selectedDateInterviews.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No interviews scheduled for this date
            </p>
          ) : (
            <div className="space-y-3">
              {selectedDateInterviews.map(interview => (
                <div
                  key={interview.id}
                  className="p-3 rounded-lg border bg-card hover:bg-accent/50 cursor-pointer transition-colors"
                  onClick={() => onSelectInterview(interview)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">
                      {format(new Date(interview.scheduled_date), 'h:mm a')}
                    </span>
                    <Badge variant="secondary" className={cn(
                      interview.status === 'scheduled' && "bg-blue-100 text-blue-800",
                      interview.status === 'completed' && "bg-green-100 text-green-800",
                      interview.status === 'cancelled' && "bg-red-100 text-red-800"
                    )}>
                      {interview.status}
                    </Badge>
                  </div>
                  <p className="font-medium">
                    {interview.candidate?.first_name} {interview.candidate?.last_name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {interview.job?.title || 'No position specified'}
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    {getTypeIcon(interview.interview_type)}
                    <span className="capitalize">{interview.interview_type}</span>
                    <span>•</span>
                    <span>{interview.duration_minutes || 60} min</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default InterviewCalendar;
