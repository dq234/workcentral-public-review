/**
 * AvailabilityModal — Inline availability checker for service pages.
 * Opens a modal for a specific resource, checks availability via RPC,
 * and routes to booking with full context preserved.
 */
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { CalendarCheck, Clock, ArrowRight, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { formatCurrency } from '@/services/workspaceService';

interface RpcFreeSlot {
  start_time: string;
  end_time: string;
}

interface RpcAvailabilityResult {
  date: string;
  is_closed: boolean;
  free_slots: RpcFreeSlot[];
  busy_slots: any[];
  opening_hours: { open: string; close: string };
}

interface AvailabilityModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resourceId: string;
  resourceName: string;
  locationId: string;
  serviceCategory: 'meeting-room' | 'training-room';
  hourlyRate?: number;
  source?: string;
}

const DURATION_OPTIONS = [
  { value: '60', label: '1 Hour' },
  { value: '120', label: '2 Hours' },
  { value: '240', label: '4 Hours (Half Day)' },
  { value: '360', label: '6 Hours' },
  { value: '480', label: '8 Hours' },
  { value: '600', label: 'Full Day (10 Hours)' },
];

const AvailabilityModal: React.FC<AvailabilityModalProps> = ({
  open,
  onOpenChange,
  resourceId,
  resourceName,
  locationId,
  serviceCategory,
  hourlyRate,
  source = 'services',
}) => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [duration, setDuration] = useState('60');
  const [loading, setLoading] = useState(false);
  const [slots, setSlots] = useState<RpcFreeSlot[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkAvailability = useCallback(async () => {
    if (!selectedDate) return;
    setLoading(true);
    setError(null);
    setSlots(null);

    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const { data, error: rpcError } = await supabase.rpc('get_resource_availability', {
        p_resource_id: resourceId,
        p_date: dateStr,
        p_duration_minutes: parseInt(duration),
      });

      if (rpcError) throw rpcError;
      const result = data as unknown as RpcAvailabilityResult;
      if (result?.is_closed) {
        setSlots([]);
      } else {
        setSlots(result?.free_slots || []);
      }
    } catch (err: any) {
      console.error('Availability check failed:', err);
      setError('Unable to check availability. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, duration, resourceId]);

  const handleBookSlot = (slot: RpcFreeSlot) => {
    if (!selectedDate) return;
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const params = new URLSearchParams({
      service: serviceCategory,
      room: resourceId,
      date: dateStr,
      time: slot.start_time,
      source,
    });
    onOpenChange(false);
    navigate(`/book?${params.toString()}`);
  };

  const handleBookDirect = () => {
    const params = new URLSearchParams({
      service: serviceCategory,
      room: resourceId,
      source,
    });
    if (selectedDate) {
      params.set('date', format(selectedDate, 'yyyy-MM-dd'));
    }
    onOpenChange(false);
    navigate(`/book?${params.toString()}`);
  };

  const availableSlots = slots || [];
  const durationHours = parseInt(duration) / 60;
  const estimatedPrice = hourlyRate ? hourlyRate * durationHours : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-primary" />
            Check Availability
          </DialogTitle>
          <DialogDescription>
            {resourceName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Date Picker */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Select Date</Label>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
              className="rounded-md border mx-auto"
            />
          </div>

          {/* Duration */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Duration</Label>
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DURATION_OPTIONS.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Estimated Price */}
          {estimatedPrice && (
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <span className="text-sm text-muted-foreground">Estimated Price</span>
              <span className="font-semibold text-primary">{formatCurrency(estimatedPrice)}</span>
            </div>
          )}

          {/* Check Button */}
          <Button
            onClick={checkAvailability}
            disabled={!selectedDate || loading}
            className="w-full"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Checking...</>
            ) : (
              <><Clock className="h-4 w-4 mr-2" /> Check Available Slots</>
            )}
          </Button>

          {/* Error */}
          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          {/* Results */}
          {slots !== null && !loading && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium">
                {availableSlots.length > 0
                  ? `${availableSlots.length} slot${availableSlots.length > 1 ? 's' : ''} available`
                  : 'No slots available for this date & duration'}
              </h4>

              {availableSlots.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                  {availableSlots.map((slot, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      className="justify-between"
                      onClick={() => handleBookSlot(slot)}
                    >
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-primary" />
                        {slot.start_time.slice(0, 5)}
                      </span>
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <XCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Try a different date or duration</p>
                </div>
              )}
            </div>
          )}

          {/* Direct Book CTA */}
          <div className="pt-2 border-t">
            <Button
              variant="ghost"
              className="w-full text-sm"
              onClick={handleBookDirect}
            >
              Skip to full booking wizard <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AvailabilityModal;
