import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { Calendar, Clock, Users, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

interface BookingDetailsStepProps {
  service: any;
  room: any;
  bookingData: any;
  onUpdate: (updates: any) => void;
}

export const BookingDetailsStep: React.FC<BookingDetailsStepProps> = ({
  service,
  room,
  bookingData,
  onUpdate
}) => {
  const [pricing, setPricing] = useState<Record<string, number>>({});
  const [availability, setAvailability] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (room) {
      fetchPricing();
      fetchAvailability();
    }
  }, [room, bookingData.date]);

  const fetchPricing = async () => {
    try {
      const { data, error } = await supabase
        .from('biz_price_books')
        .select('*')
        .eq('room_id', room.id)
        .eq('is_active', true);

      if (error) throw error;

      const pricingMap: Record<string, number> = {};
      data?.forEach(price => {
        pricingMap[price.unit] = price.price_ngn;
      });
      setPricing(pricingMap);
    } catch (error) {
      console.error('Error fetching pricing:', error);
    }
  };

  const fetchAvailability = async () => {
    if (!bookingData.date || !room) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('biz_availability_windows')
        .select('*')
        .eq('room_id', room.id)
        .eq('enabled', true);

      if (error) throw error;

      setAvailability(data || []);
    } catch (error) {
      console.error('Error fetching availability:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDuration = () => {
    if (!bookingData.startTime || !bookingData.endTime) return 0;
    
    const start = new Date(`2000-01-01 ${bookingData.startTime}`);
    const end = new Date(`2000-01-01 ${bookingData.endTime}`);
    
    return (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  };

  const calculateTotalAmount = () => {
    const duration = calculateDuration();
    if (!duration || !pricing.hour) return 0;
    
    let rate = pricing.hour; // Default to hourly rate
    
    // Check if duration qualifies for better rates
    if (duration >= 10 && pricing['full-day']) {
      rate = pricing['full-day'] / 10; // Convert full-day to hourly equivalent
    } else if (duration >= 4 && pricing['half-day']) {
      rate = pricing['half-day'] / 4; // Convert half-day to hourly equivalent
    }
    
    return duration * rate;
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour <= 18; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      slots.push(`${hour.toString().padStart(2, '0')}:30`);
    }
    return slots;
  };

  const generateAttendeeOptions = () => {
    const options = [];
    for (let i = 1; i <= room.capacity_max; i++) {
      options.push(i);
    }
    return options;
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  useEffect(() => {
    const duration = calculateDuration();
    const totalAmount = calculateTotalAmount();
    
    onUpdate({
      duration,
      totalAmount,
      attendees: bookingData.attendees || 1
    });
  }, [bookingData.startTime, bookingData.endTime]);

  const timeSlots = generateTimeSlots();
  const attendeeOptions = generateAttendeeOptions();
  const duration = calculateDuration();
  const totalAmount = calculateTotalAmount();

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Booking Details</h2>
        <p className="text-muted-foreground">
          Choose your preferred date, time, and duration
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Date & Time Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Date & Time
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="date">Preferred Date</Label>
              <Input
                id="date"
                type="date"
                min={getMinDate()}
                value={bookingData.date || ''}
                onChange={(e) => onUpdate({ date: e.target.value })}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startTime">Start Time</Label>
                <Select 
                  value={bookingData.startTime || ''} 
                  onValueChange={(value) => onUpdate({ startTime: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select start time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        {slot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="endTime">End Time</Label>
                <Select 
                  value={bookingData.endTime || ''} 
                  onValueChange={(value) => onUpdate({ endTime: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select end time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        {slot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="attendees">Number of Attendees</Label>
              <Select 
                value={bookingData.attendees?.toString() || '1'} 
                onValueChange={(value) => onUpdate({ attendees: parseInt(value) })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select attendees" />
                </SelectTrigger>
                <SelectContent>
                  {attendeeOptions.map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num} {num === 1 ? 'person' : 'people'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Pricing & Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Pricing Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Room:</span>
                <span className="font-medium">{room.name}</span>
              </div>
              
              {duration > 0 && (
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span className="font-medium">{duration} hour{duration !== 1 ? 's' : ''}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Attendees:</span>
                <span className="font-medium">{bookingData.attendees || 1}</span>
              </div>

              {pricing.hour && (
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Hourly Rate:</span>
                    <span>₦{pricing.hour.toLocaleString()}</span>
                  </div>
                  {pricing['half-day'] && (
                    <div className="flex justify-between">
                      <span>Half Day (4hrs):</span>
                      <span>₦{pricing['half-day'].toLocaleString()}</span>
                    </div>
                  )}
                  {pricing['full-day'] && (
                    <div className="flex justify-between">
                      <span>Full Day (10hrs):</span>
                      <span>₦{pricing['full-day'].toLocaleString()}</span>
                    </div>
                  )}
                </div>
              )}

              {totalAmount > 0 && (
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Amount:</span>
                    <span className="text-primary">₦{totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Special Requirements */}
      <Card>
        <CardHeader>
          <CardTitle>Special Requirements</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label htmlFor="specialRequests">Additional Requests (Optional)</Label>
            <Textarea
              id="specialRequests"
              placeholder="Any special setup, equipment, or catering requirements..."
              value={bookingData.specialRequests || ''}
              onChange={(e) => onUpdate({ specialRequests: e.target.value })}
              className="mt-1"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Availability Status */}
      {loading && (
        <Card>
          <CardContent className="flex items-center justify-center py-6">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="ml-2">Checking availability...</span>
          </CardContent>
        </Card>
      )}
    </div>
  );
};