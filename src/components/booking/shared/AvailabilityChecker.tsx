
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { AvailabilityEngine } from '@/services/workspace/booking/availabilityEngine';
import { AvailabilityQuery, BookingSlot } from '@/types/booking';

interface AvailabilityCheckerProps {
  query: AvailabilityQuery;
  onSlotSelect?: (slot: BookingSlot) => void;
  selectedSlot?: BookingSlot;
}

export const AvailabilityChecker: React.FC<AvailabilityCheckerProps> = ({
  query,
  onSlotSelect,
  selectedSlot
}) => {
  const [slots, setSlots] = useState<BookingSlot[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkAvailability = async () => {
      if (!query.serviceId || !query.startDate) return;
      
      setLoading(true);
      try {
        const availableSlots = await AvailabilityEngine.checkAvailability(query);
        setSlots(availableSlots);
      } catch (error) {
        console.error('Failed to check availability:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAvailability();
  }, [query]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Checking Availability...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const availableSlots = slots.filter(slot => slot.available);
  const unavailableSlots = slots.filter(slot => !slot.available);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center">
            <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
            Available Times
          </span>
          <Badge variant="secondary">
            {availableSlots.length} available
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {availableSlots.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            No available slots for the selected date
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {availableSlots.map((slot, index) => (
              <button
                key={index}
                onClick={() => onSlotSelect?.(slot)}
                className={`p-3 text-sm border rounded-lg transition-colors ${
                  selectedSlot?.startTime === slot.startTime
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border hover:border-primary/50 hover:bg-primary/5'
                }`}
              >
                <div className="font-medium">
                  {slot.startTime} - {slot.endTime}
                </div>
                {slot.price && (
                  <div className="text-xs text-muted-foreground">
                    ₦{slot.price.toLocaleString()}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        {unavailableSlots.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center">
              <XCircle className="w-4 h-4 mr-2" />
              Unavailable Times
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {unavailableSlots.map((slot, index) => (
                <div
                  key={index}
                  className="p-3 text-sm border border-red-200 bg-red-50 text-red-600 rounded-lg opacity-60"
                >
                  {slot.startTime} - {slot.endTime}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
