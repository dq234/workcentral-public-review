import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Phone, Mail, Clock, TrendingUp, TrendingDown, Target, X, ExternalLink } from 'lucide-react';

interface CalendarIntegrationProps {
  leadData?: {
    name: string;
    email: string;
    company: string;
    position: string;
    urgency: string;
    leadGrade: string;
  };
  onBookingComplete?: (bookingData: any) => void;
}

const CalendarIntegration: React.FC<CalendarIntegrationProps> = ({
  leadData,
  onBookingComplete
}) => {
  const getMeetingTypeByUrgency = (urgency: string) => {
    switch (urgency?.toLowerCase()) {
      case 'immediate':
        return {
          type: 'consultation',
          duration: 30,
          title: 'Urgent Recruitment Consultation',
          description: 'Immediate discussion about your urgent hiring needs',
          color: 'destructive'
        };
      case 'within_month':
        return {
          type: 'consultation',
          duration: 45,
          title: 'Strategic Recruitment Consultation',
          description: 'Comprehensive discussion about your recruitment strategy',
          color: 'default'
        };
      case 'within_quarter':
        return {
          type: 'discovery',
          duration: 30,
          title: 'Recruitment Planning Session',
          description: 'Planning and preparation for your upcoming hiring needs',
          color: 'secondary'
        };
      default:
        return {
          type: 'discovery',
          duration: 30,
          title: 'Recruitment Discovery Call',
          description: 'Initial consultation to understand your hiring goals',
          color: 'secondary'
        };
    }
  };

  const getGradeBadgeVariant = (grade: string) => {
    switch (grade) {
      case 'A': return 'default';
      case 'B': return 'secondary';
      case 'C': return 'outline';
      case 'D': return 'outline';
      default: return 'outline';
    }
  };

  const meetingType = leadData ? getMeetingTypeByUrgency(leadData.urgency) : {
    type: 'consultation',
    duration: 30,
    title: 'Recruitment Consultation',
    description: 'Let\'s discuss your hiring needs',
    color: 'default'
  };

  const [showBookingWidget, setShowBookingWidget] = useState(false);

  const handleZohoBookingsClick = () => {
    setShowBookingWidget(true);
    console.log('Zoho Bookings widget opened for:', leadData?.name);
  };

  const handleOpenInNewWindow = () => {
    // Fallback: open in new window
    const zohoBookingsUrl = 'https://bookings.workcentral.ng/portal-embed#/recraftonboarding';
    window.open(zohoBookingsUrl, '_blank', 'width=900,height=750,scrollbars=yes,resizable=yes');
  };

  return (
    <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Schedule Your Consultation
          </CardTitle>
          {leadData?.leadGrade && (
            <Badge variant={getGradeBadgeVariant(leadData.leadGrade)}>
              Grade {leadData.leadGrade} Lead
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Meeting Information */}
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Target className="w-5 h-5 text-primary mt-1" />
            <div>
              <h4 className="font-semibold">{meetingType.title}</h4>
              <p className="text-sm text-muted-foreground">{meetingType.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-primary" />
            <span className="text-sm">
              {meetingType.duration} minutes • One-on-one consultation
            </span>
          </div>

          {leadData?.urgency === 'immediate' && (
            <div className="flex items-center gap-3 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
              <TrendingUp className="w-5 h-5 text-destructive" />
              <div>
                <p className="text-sm font-medium text-destructive">Priority Booking Available</p>
                <p className="text-xs text-destructive/80">Next available slot within 2 hours</p>
              </div>
            </div>
          )}
        </div>

        {/* Personalized Message */}
        {leadData && (
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-sm">
              <strong>Hi {leadData.name}!</strong> Based on your interest in hiring for{' '}
              <strong>{leadData.position}</strong> at <strong>{leadData.company}</strong>, 
              our recruitment specialists are ready to provide personalized guidance.
            </p>
          </div>
        )}

        {/* What to Expect */}
        <div className="space-y-3">
          <h4 className="font-medium">What to expect in this call:</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
              Review your specific hiring requirements and timeline
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
              Discuss market conditions and competitive landscape
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
              Get preliminary recommendations and next steps
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
              Explore how we can accelerate your hiring process
            </li>
          </ul>
        </div>

        {/* Booking Widget or CTA Buttons */}
        {showBookingWidget ? (
          <div className="space-y-4">
            {/* Widget Header */}
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-t-lg">
              <h4 className="font-medium">Schedule Your Consultation</h4>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleOpenInNewWindow}
                  className="h-8 w-8 p-0"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowBookingWidget(false)}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            {/* Embedded Booking Widget */}
            <div className="relative rounded-b-lg overflow-hidden border">
              <iframe
                src="https://bookings.workcentral.ng/portal-embed#/recraftonboarding"
                width="100%"
                height="600"
                frameBorder="0"
                allowFullScreen
                className="block w-full"
                title="WorkCentral Booking System"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <Button 
              onClick={handleZohoBookingsClick} 
              className="w-full" 
              size="lg"
              variant={meetingType.color as any}
            >
              <Calendar className="w-4 h-4 mr-2" />
              {leadData?.urgency === 'immediate' 
                ? 'Book Priority Consultation' 
                : 'Schedule Free Consultation'
              }
            </Button>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm">
                <Phone className="w-4 h-4 mr-2" />
                Call Now
              </Button>
              <Button variant="outline" size="sm">
                <Mail className="w-4 h-4 mr-2" />
                Email Us
              </Button>
            </div>
          </div>
        )}

        {/* Trust Indicators */}
        <div className="text-center space-y-2 pt-4 border-t">
          <p className="text-xs text-muted-foreground">
            ✓ No commitment required • ✓ Free consultation • ✓ Expert guidance
          </p>
          <p className="text-xs text-muted-foreground">
            Join 500+ companies who've accelerated their hiring with WorkCentral
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default CalendarIntegration;