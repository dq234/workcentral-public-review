import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  CheckCircle, 
  Calendar, 
  MapPin, 
  Clock, 
  Users, 
  Mail,
  Phone,
  Download,
  Share2,
  ArrowRight
} from 'lucide-react';

interface ConfirmationStepProps {
  bookingData: any;
  onComplete: (bookingId: string) => void;
}

export const ConfirmationStep: React.FC<ConfirmationStepProps> = ({
  bookingData,
  onComplete
}) => {
  const bookingReference = bookingData.booking_reference || `WC-${Date.now().toString().slice(-6)}`;

  const handleDownloadConfirmation = () => {
    // In a real app, this would generate and download a PDF
    console.log('Downloading confirmation...');
  };

  const handleShareBooking = () => {
    // In a real app, this would open share options
    console.log('Sharing booking...');
  };

  const handleViewDashboard = () => {
    onComplete(bookingData.booking_id || bookingReference);
  };

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-green-600 mb-2">Booking Confirmed!</h2>
        <p className="text-muted-foreground text-lg">
          Your space has been successfully reserved
        </p>
      </div>

      {/* Booking Reference */}
      <Card>
        <CardContent className="p-6 text-center">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Booking Reference</p>
            <p className="text-2xl font-bold font-mono tracking-wider">{bookingReference}</p>
            <Badge variant="secondary" className="text-xs">
              Keep this reference for your records
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Booking Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Booking Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">{bookingData.location?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {bookingData.location?.address}, {bookingData.location?.city}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">{bookingData.service?.name}</p>
                  <p className="text-sm text-muted-foreground">{bookingData.room?.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">
                    {bookingData.date ? new Date(bookingData.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 'Date not specified'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {bookingData.startTime} - {bookingData.endTime} 
                    ({bookingData.duration} hour{bookingData.duration !== 1 ? 's' : ''})
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">{bookingData.attendees || 1} attendees</p>
                  <p className="text-sm text-muted-foreground">
                    Capacity: Up to {bookingData.room?.capacity_max} people
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="flex justify-between text-lg font-bold">
              <span>Total Paid:</span>
              <span className="text-green-600">₦{bookingData.totalAmount?.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>

        {/* Contact & Next Steps */}
        <Card>
          <CardHeader>
            <CardTitle>What's Next?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Confirmation Email</p>
                  <p className="text-sm text-muted-foreground">
                    Sent to {bookingData.contactInfo?.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">SMS Updates</p>
                  <p className="text-sm text-muted-foreground">
                    Sent to {bookingData.contactInfo?.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Calendar Invite</p>
                  <p className="text-sm text-muted-foreground">
                    Added to your calendar automatically
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <h4 className="font-medium">Important Notes:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Arrive 10 minutes before your booking time</li>
                <li>• Bring a valid ID for security verification</li>
                <li>• Contact us if you need to modify your booking</li>
                {bookingData.specialRequests && (
                  <li>• Your special requests have been noted</li>
                )}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button variant="outline" onClick={handleDownloadConfirmation}>
          <Download className="h-4 w-4 mr-2" />
          Download Confirmation
        </Button>
        
        <Button variant="outline" onClick={handleShareBooking}>
          <Share2 className="h-4 w-4 mr-2" />
          Share Booking
        </Button>
        
        <Button onClick={handleViewDashboard} className="bg-primary">
          <ArrowRight className="h-4 w-4 mr-2" />
          View My Bookings
        </Button>
      </div>

      {/* Support Information */}
      <Card>
        <CardContent className="p-4 text-center">
          <p className="text-sm text-muted-foreground">
            Need help? Contact our support team at{' '}
            <a href="mailto:support@workcentral.com" className="text-primary hover:underline">
              support@workcentral.com
            </a>{' '}
            or call{' '}
            <a href="tel:+2348012345678" className="text-primary hover:underline">
              +234 801 234 5678
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};