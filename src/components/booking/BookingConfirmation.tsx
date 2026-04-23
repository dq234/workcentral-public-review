// UX-JOURNEY: meeting_room
// Added: TrustPack, SupportCTA - enhances booking confirmation with trust elements

import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Mail, Calendar, MapPin, Phone, Clock, Users, Zap, ArrowRight, Download } from 'lucide-react';
import { TrustPack } from '@/components/ux/TrustPack';
import { SupportCTA } from '@/components/ux/SupportCTA';
import { useTranslation } from 'react-i18next';
import { downloadICSFile } from '@/utils/generateICS';
import { BookingConfirmationActions } from './BookingConfirmationActions';

export interface CalendarReadyData {
  start_at: string;
  end_at: string;
  duration: string;
  resource_name: string;
  resource_category: string;
  location_name: string;
  location_address: string;
  attendees: number;
}

interface BookingConfirmationProps {
  bookingId: string;
  onStartNewBooking?: () => void;
  onViewDashboard?: () => void;
  calendarData?: CalendarReadyData;
}

export const BookingConfirmation: React.FC<BookingConfirmationProps> = ({
  bookingId,
  onStartNewBooking,
  onViewDashboard,
  calendarData
}) => {
  const { t } = useTranslation();

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl text-green-600">{t('booking.booking_confirmed')}</CardTitle>
          <p className="text-muted-foreground">
            {t('booking.confirmed_desc')}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Booking Reference */}
          <div className="bg-muted/50 rounded-lg p-4">
            <h3 className="font-semibold mb-2">{t('booking.booking_reference')}</h3>
            <p className="text-lg font-mono bg-background p-2 rounded border">{bookingId}</p>
          </div>

          {/* Calendar-Ready Details */}
          {calendarData && (
            <div className="bg-muted/50 rounded-lg p-4 space-y-3">
              <h3 className="font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                {t('booking.event_details', 'Event Details')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{t('booking.starts', 'Starts')}</p>
                    <p className="text-muted-foreground font-mono text-xs">{new Date(calendarData.start_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{t('booking.ends', 'Ends')}</p>
                    <p className="text-muted-foreground font-mono text-xs">{new Date(calendarData.end_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{t('booking.duration', 'Duration')}</p>
                    <p className="text-muted-foreground">{calendarData.duration}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Users className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{t('booking.attendees', 'Attendees')}</p>
                    <p className="text-muted-foreground">{calendarData.attendees}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 sm:col-span-2">
                  <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{calendarData.resource_name}</p>
                    <p className="text-muted-foreground">{calendarData.location_name}{calendarData.location_address ? ` — ${calendarData.location_address}` : ''}</p>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <p className="text-sm font-medium mb-2 text-foreground">{t('booking.add_to_calendar', 'Add to Calendar')}</p>
                <BookingConfirmationActions bookingId={bookingId} calendarData={calendarData} />
              </div>
            </div>
          )}

          {/* What Happens Next */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">{t('booking.what_happens_next')}</h3>
            
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 mt-0.5 text-blue-600" />
              <div>
                <h4 className="font-medium">{t('booking.welcome_email_sent')}</h4>
                <p className="text-sm text-muted-foreground">
                  {t('booking.welcome_email_desc')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 mt-0.5 text-green-600" />
              <div>
                <h4 className="font-medium">{t('booking.calendar_invite')}</h4>
                <p className="text-sm text-muted-foreground">
                  {t('booking.calendar_invite_desc')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 mt-0.5 text-orange-600" />
              <div>
                <h4 className="font-medium">{t('booking.location_access')}</h4>
                <p className="text-sm text-muted-foreground">
                  {t('booking.location_access_desc')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 mt-0.5 text-purple-600" />
              <div>
                <h4 className="font-medium">{t('booking.support_available')}</h4>
                <p className="text-sm text-muted-foreground">
                  {t('booking.support_available_desc')}
                </p>
              </div>
            </div>
          </div>

          {/* Important Notes */}
          <div className="border-t pt-6">
            <h3 className="font-semibold mb-3">{t('booking.important_notes')}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {t('booking.arrive_early')}
              </li>
              <li className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                {t('booking.bring_id')}
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                {t('booking.check_email_instructions')}
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                {t('booking.contact_for_changes')}
              </li>
            </ul>
          </div>

          {/* Bizavest Upsell Banner */}
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background rounded-lg p-4 border border-primary/20">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold">{t('booking.manage_bookings')}</h4>
                  <Badge variant="secondary" className="text-xs">{t('booking.recommended')}</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  {t('booking.bizavest_upsell')}
                </p>
                <Button size="sm" asChild>
                  <Link to="/solutions/business-management-software">
                    {t('booking.start_free_trial')} <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Trust Elements */}
          <TrustPack variant="compact" className="pt-4" />

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            {onStartNewBooking && (
              <Button onClick={onStartNewBooking} className="flex-1">
                {t('booking.book_another_space')}
              </Button>
            )}
            {onViewDashboard && (
              <Button onClick={onViewDashboard} variant="outline" className="flex-1">
                {t('booking.view_dashboard')}
              </Button>
            )}
          </div>
          
          {/* Support CTA */}
          <SupportCTA 
            variant="inline" 
            contextLabel="my booking" 
            prefilledMessage={`Hi, I have a question about my booking ${bookingId}`}
          />
        </CardContent>
      </Card>
    </div>
  );
};