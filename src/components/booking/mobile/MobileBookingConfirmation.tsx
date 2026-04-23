
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Calendar, MapPin, Clock, Users, Mail, Phone } from 'lucide-react';
import { motion } from 'framer-motion';

interface MobileBookingConfirmationProps {
  bookingId: string;
  bookingDetails?: any;
  onStartNewBooking?: () => void;
}

export const MobileBookingConfirmation: React.FC<MobileBookingConfirmationProps> = ({
  bookingId,
  bookingDetails,
  onStartNewBooking
}) => {
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Success Message */}
      <motion.div variants={itemVariants}>
        <Card className="border-0 shadow-lg bg-gradient-to-r from-green-50 to-emerald-50">
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Booking Confirmed!
            </h2>
            <p className="text-gray-600 mb-4">
              Your workspace booking has been successfully created
            </p>
            <div className="bg-white rounded-lg p-3 inline-block">
              <p className="text-sm text-gray-500">Booking Reference</p>
              <p className="font-mono text-lg font-semibold text-green-600">
                {bookingId}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Booking Details */}
      {bookingDetails && (
        <motion.div variants={itemVariants}>
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg">Booking Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="font-medium">{bookingDetails.serviceName || 'Selected Service'}</p>
                  <p className="text-sm text-gray-500">{bookingDetails.locationName || 'Selected Location'}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="font-medium">Date</p>
                  <p className="text-sm text-gray-500">
                    {bookingDetails.date || 'Today'}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="font-medium">Time</p>
                  <p className="text-sm text-gray-500">
                    {bookingDetails.startTime || '09:00'} - {bookingDetails.endTime || '17:00'}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Users className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="font-medium">Attendees</p>
                  <p className="text-sm text-gray-500">
                    {bookingDetails.attendees || 1} people
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Next Steps */}
      <motion.div variants={itemVariants}>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg">What's Next?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start space-x-3">
              <Mail className="w-5 h-5 text-blue-500 mt-0.5" />
              <div>
                <p className="font-medium">Confirmation Email</p>
                <p className="text-sm text-gray-500">
                  Check your email for booking details and access instructions
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Calendar className="w-5 h-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium">Calendar Invite</p>
                <p className="text-sm text-gray-500">
                  Add this booking to your calendar using the link in your email
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Phone className="w-5 h-5 text-purple-500 mt-0.5" />
              <div>
                <p className="font-medium">Need Help?</p>
                <p className="text-sm text-gray-500">
                  Contact our support team if you have any questions
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Action Buttons */}
      <motion.div variants={itemVariants} className="space-y-3">
        {onStartNewBooking && (
          <Button
            onClick={onStartNewBooking}
            className="w-full py-6 text-lg font-medium"
          >
            Book Another Space
          </Button>
        )}
        
        <Button
          variant="outline"
          className="w-full py-6 text-lg font-medium"
        >
          View Dashboard
        </Button>
        
        <Button
          variant="ghost"
          className="w-full py-6 text-lg font-medium"
        >
          Download Confirmation
        </Button>
      </motion.div>
    </motion.div>
  );
};
