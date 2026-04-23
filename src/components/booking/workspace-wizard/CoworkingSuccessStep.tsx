/**
 * Step 5: Coworking Success Screen
 * QR pass, calendar add, community CTA
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  CheckCircle2, 
  QrCode, 
  CalendarPlus, 
  Users, 
  MapPin,
  Clock,
  Download,
  ArrowRight,
  Sparkles,
  Share2
} from 'lucide-react';
import { formatNaira } from '@/hooks/coworking/useCoworkingPricing';

interface CoworkingSuccessStepProps {
  orderDetails: {
    orderId: string;
    locationName: string;
    locationAddress: string;
    passTypeName: string;
    tier: string;
    validFrom: string;
    validUntil: string;
    totalPaid: number;
    currency: string;
    isMembership: boolean;
  };
  onAddToCalendar?: () => void;
  onDownloadReceipt?: () => void;
}

const confettiVariants = {
  initial: { scale: 0, rotate: -180 },
  animate: { 
    scale: 1, 
    rotate: 0,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 20
    }
  }
};

export const CoworkingSuccessStep: React.FC<CoworkingSuccessStepProps> = ({
  orderDetails,
  onAddToCalendar,
  onDownloadReceipt
}) => {
  const {
    orderId,
    locationName,
    locationAddress,
    passTypeName,
    tier,
    validFrom,
    validUntil,
    totalPaid,
    isMembership
  } = orderDetails;

  // Format dates for display
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-NG', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="max-w-lg mx-auto text-center">
      {/* Success Animation */}
      <motion.div
        variants={confettiVariants}
        initial="initial"
        animate="animate"
        className="mb-6"
      >
        <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle2 className="h-10 w-10 text-green-600" />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-2xl font-bold mb-2">
          {isMembership ? 'Welcome to the Community!' : 'Access Pass Confirmed!'}
        </h2>
        <p className="text-muted-foreground mb-6">
          {isMembership 
            ? 'Your membership is now active. Enjoy unlimited access!'
            : 'Your access pass is ready. Show this at reception.'}
        </p>
      </motion.div>

      {/* QR Code Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="mb-6 overflow-hidden">
          <CardContent className="p-6">
            {/* QR Placeholder */}
            <div className="w-48 h-48 mx-auto mb-4 bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl flex items-center justify-center border-2 border-dashed border-primary/20">
              <div className="text-center">
                <QrCode className="h-16 w-16 mx-auto text-primary/40 mb-2" />
                <p className="text-xs text-muted-foreground">
                  QR Code<br />Generating
                </p>
              </div>
            </div>

            {/* Access Code */}
            <div className="bg-primary/5 rounded-lg p-4 mb-4">
              <p className="text-xs text-muted-foreground mb-1">Your Access Code</p>
              <p className="text-2xl font-mono font-bold tracking-widest text-primary">
                {orderId.slice(0, 8).toUpperCase()}
              </p>
            </div>

            <Separator className="mb-4" />

            {/* Details */}
            <div className="space-y-3 text-left">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">{locationName}</p>
                  <p className="text-xs text-muted-foreground">{locationAddress}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">{passTypeName}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="secondary" className="text-xs capitalize">{tier}</Badge>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm bg-muted/50 rounded-lg p-3">
                <div>
                  <p className="text-xs text-muted-foreground">Valid From</p>
                  <p className="font-medium">{formatDate(validFrom)}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Valid Until</p>
                  <p className="font-medium">{formatDate(validUntil)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-3 mb-8"
      >
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={onAddToCalendar} className="w-full">
            <CalendarPlus className="h-4 w-4 mr-2" />
            Add to Calendar
          </Button>
          <Button variant="outline" onClick={onDownloadReceipt} className="w-full">
            <Download className="h-4 w-4 mr-2" />
            Download Receipt
          </Button>
        </div>

        <Button variant="outline" className="w-full" asChild>
          <a href={`https://wa.me/?text=${encodeURIComponent(`I just got access to ${locationName}! 🎉`)}`} target="_blank" rel="noopener noreferrer">
            <Share2 className="h-4 w-4 mr-2" />
            Share with Friends
          </a>
        </Button>
      </motion.div>

      {/* Community CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Users className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Join Our Community</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Connect with other members, attend events, and unlock exclusive perks.
            </p>
            <Button className="w-full" asChild>
              <Link to="/app/community">
                <Sparkles className="h-4 w-4 mr-2" />
                Complete Your Profile
              </Link>
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Back to Dashboard Link */}
      <p className="mt-6">
        <Link to="/app/coworking" className="text-sm text-primary hover:underline">
          Go to My Coworking Dashboard →
        </Link>
      </p>
    </div>
  );
};

export default CoworkingSuccessStep;
