import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, User, Mail, Phone, MapPin, Star, Clock, CheckCircle } from 'lucide-react';

interface ExpressCheckInProps {
  visitorData: {
    first_name: string;
    last_name: string;
    email: string;
    company: string;
    phone: string | null;
    host_name: string | null;
    location_id: string;
    visitor_type: string;
  };
  visitCount: number;
  locationName?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export const ExpressCheckIn: React.FC<ExpressCheckInProps> = ({ 
  visitorData, 
  visitCount,
  locationName,
  onConfirm, 
  onCancel,
  isSubmitting = false
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="max-w-2xl mx-auto"
    >
      <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <CardTitle className="flex items-center justify-between text-2xl">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8" />
                <span>Welcome Back!</span>
              </div>
              <Badge className="bg-white/20 text-white border-white/30">
                Visit #{visitCount}
              </Badge>
            </CardTitle>
            <p className="text-emerald-50 mt-2">
              We found your information. Confirm your visit in 10 seconds.
            </p>
          </motion.div>
        </CardHeader>
        
        <CardContent className="p-8 space-y-6">
          {/* Visitor Info Display */}
          <motion.div 
            className="space-y-4"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Visitor Name</p>
                  <p className="text-xl font-bold text-foreground">
                    {visitorData.first_name} {visitorData.last_name}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="font-medium text-sm">{visitorData.email}</p>
                  </div>
                </div>

                {visitorData.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Phone</p>
                      <p className="font-medium text-sm">{visitorData.phone}</p>
                    </div>
                  </div>
                )}

                {visitorData.company && (
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Company</p>
                      <p className="font-medium text-sm">{visitorData.company}</p>
                    </div>
                  </div>
                )}

                {locationName && (
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Location</p>
                      <p className="font-medium text-sm">{locationName}</p>
                    </div>
                  </div>
                )}

                {visitorData.host_name && (
                  <div className="flex items-center gap-3 md:col-span-2">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Host</p>
                      <p className="font-medium text-sm">{visitorData.host_name}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Loyalty Recognition */}
            {visitCount >= 5 && (
              <motion.div 
                className="bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-lg p-4"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-3">
                  <Star className="h-6 w-6 text-amber-500" />
                  <div>
                    <p className="font-semibold text-amber-900">Valued Visitor</p>
                    <p className="text-sm text-amber-700">
                      Thank you for visiting us {visitCount} times!
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Action Buttons */}
          <motion.div 
            className="flex gap-4 pt-4"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              size="lg"
              className="flex-1 h-14 text-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
              onClick={onConfirm}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Clock className="h-5 w-5 mr-2 animate-spin" />
                  Checking In...
                </>
              ) : (
                <>
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Check In Now
                </>
              )}
            </Button>
            
            <Button
              size="lg"
              variant="outline"
              className="h-14 px-8"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Update Info
            </Button>
          </motion.div>

          <p className="text-xs text-center text-muted-foreground">
            Information not correct? Click "Update Info" to enter new details
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
};
