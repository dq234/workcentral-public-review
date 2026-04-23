
import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, CheckCircle, Clock, AlertCircle, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';

interface RealTimeBookingStatusProps {
  bookingId: string;
  locationId: string;
}

type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

interface BookingUpdate {
  id: string;
  status: BookingStatus;
  updated_at: string;
  occupancy?: number;
  max_capacity?: number;
}

export const RealTimeBookingStatus: React.FC<RealTimeBookingStatusProps> = ({
  bookingId,
  locationId
}) => {
  const [status, setStatus] = useState<BookingStatus>('pending');
  const [occupancy, setOccupancy] = useState(0);
  const [maxCapacity, setMaxCapacity] = useState(10);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Subscribe to real-time booking updates
    const channel = supabase
      .channel(`booking_${bookingId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `id=eq.${bookingId}`
        },
        (payload) => {
          console.log('Booking update received:', payload);
          const update = payload.new as BookingUpdate;
          setStatus(update.status);
          setLastUpdate(new Date());
          
          if (update.occupancy !== undefined) {
            setOccupancy(update.occupancy);
          }
          if (update.max_capacity !== undefined) {
            setMaxCapacity(update.max_capacity);
          }
        }
      )
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED');
      });

    // Subscribe to real-time occupancy updates for the location
    const occupancyChannel = supabase
      .channel(`location_${locationId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'location_occupancy',
          filter: `location_id=eq.${locationId}`
        },
        (payload) => {
          console.log('Occupancy update received:', payload);
          const update = payload.new as any;
          if (update.current_occupancy !== undefined) {
            setOccupancy(update.current_occupancy);
          }
        }
      )
      .subscribe();

    // Simulate real-time updates for demo
    const simulateUpdates = setInterval(() => {
      const statuses: BookingStatus[] = ['confirmed', 'in_progress', 'completed'];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      const randomOccupancy = Math.floor(Math.random() * maxCapacity);
      
      setStatus(randomStatus);
      setOccupancy(randomOccupancy);
      setLastUpdate(new Date());
    }, 10000); // Update every 10 seconds for demo

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(occupancyChannel);
      clearInterval(simulateUpdates);
    };
  }, [bookingId, locationId, maxCapacity]);

  const getStatusConfig = () => {
    switch (status) {
      case 'pending':
        return {
          icon: <Clock className="h-4 w-4" />,
          label: 'Pending Confirmation',
          color: 'bg-yellow-100 text-yellow-800',
          animate: true
        };
      case 'confirmed':
        return {
          icon: <CheckCircle className="h-4 w-4" />,
          label: 'Confirmed',
          color: 'bg-green-100 text-green-800',
          animate: false
        };
      case 'in_progress':
        return {
          icon: <Users className="h-4 w-4" />,
          label: 'In Progress',
          color: 'bg-blue-100 text-blue-800',
          animate: true
        };
      case 'completed':
        return {
          icon: <CheckCircle className="h-4 w-4" />,
          label: 'Completed',
          color: 'bg-gray-100 text-gray-800',
          animate: false
        };
      case 'cancelled':
        return {
          icon: <AlertCircle className="h-4 w-4" />,
          label: 'Cancelled',
          color: 'bg-red-100 text-red-800',
          animate: false
        };
      default:
        return {
          icon: <Clock className="h-4 w-4" />,
          label: 'Unknown',
          color: 'bg-gray-100 text-gray-800',
          animate: false
        };
    }
  };

  const statusConfig = getStatusConfig();
  const occupancyPercentage = (occupancy / maxCapacity) * 100;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Booking Status</h3>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-xs text-muted-foreground">
                {isConnected ? 'Live' : 'Offline'}
              </span>
            </div>
          </div>

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Badge className={`${statusConfig.color} flex items-center space-x-2 px-3 py-1`}>
              <AnimatePresence>
                {statusConfig.animate ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  >
                    <Loader2 className="h-4 w-4" />
                  </motion.div>
                ) : (
                  statusConfig.icon
                )}
              </AnimatePresence>
              <span>{statusConfig.label}</span>
            </Badge>
          </motion.div>

          <p className="text-xs text-muted-foreground mt-2">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </p>
        </CardContent>
      </Card>

      {status === 'in_progress' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Current Occupancy</h4>
                <span className="text-sm font-semibold">
                  {occupancy}/{maxCapacity}
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <motion.div
                  className={`h-2 rounded-full transition-all duration-500 ${
                    occupancyPercentage > 80 ? 'bg-red-500' :
                    occupancyPercentage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${occupancyPercentage}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
              
              <p className="text-xs text-muted-foreground">
                {occupancyPercentage.toFixed(0)}% capacity utilized
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};
