import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useStaffAvailability } from '@/hooks/useStaffAvailability';
import { Clock, Plus, Trash2, CalendarOff } from 'lucide-react';

interface StaffAvailabilityEditorProps {
  workspaceId: string;
  staffId?: string;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const StaffAvailabilityEditor: React.FC<StaffAvailabilityEditorProps> = ({
  workspaceId,
  staffId,
}) => {
  const {
    weeklySlots,
    timeOff,
    isLoading,
    addSlot,
    removeSlot,
    addTimeOff,
    removeTimeOff,
  } = useStaffAvailability(workspaceId, staffId);

  const [newDay, setNewDay] = useState<string>('1');
  const [newStart, setNewStart] = useState('09:00');
  const [newEnd, setNewEnd] = useState('17:00');
  const [offStart, setOffStart] = useState('');
  const [offEnd, setOffEnd] = useState('');
  const [offReason, setOffReason] = useState('');

  const handleAddSlot = () => {
    addSlot({
      workspace_id: workspaceId,
      staff_id: staffId || '',
      day_of_week: parseInt(newDay),
      start_time: newStart,
      end_time: newEnd,
    });
  };

  const handleAddTimeOff = () => {
    if (!offStart || !offEnd) return;
    addTimeOff({
      start_at: new Date(offStart).toISOString(),
      end_at: new Date(offEnd).toISOString(),
      reason: offReason || undefined,
    });
    setOffStart('');
    setOffEnd('');
    setOffReason('');
  };

  if (isLoading) {
    return <div className="animate-pulse h-40 bg-muted rounded-lg" />;
  }

  // Group slots by day
  const slotsByDay = DAY_NAMES.map((name, idx) => ({
    name,
    day: idx,
    slots: weeklySlots.filter(s => s.day_of_week === idx),
  }));

  return (
    <div className="space-y-6">
      {/* Weekly Availability */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-5 w-5 text-primary" />
            Weekly Availability
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {slotsByDay.map(({ name, day, slots }) => (
            <div key={day} className="flex items-start gap-3">
              <span className="w-24 text-sm font-medium pt-1">{name}</span>
              <div className="flex-1 flex flex-wrap gap-2">
                {slots.length === 0 && (
                  <span className="text-xs text-muted-foreground pt-1">Not available</span>
                )}
                {slots.map(slot => (
                  <Badge key={slot.id} variant="secondary" className="flex items-center gap-1">
                    {slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}
                    <button onClick={() => removeSlot(slot.id)} className="ml-1 hover:text-destructive">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          ))}

          {/* Add new slot */}
          <div className="flex items-end gap-2 pt-4 border-t">
            <div>
              <Label className="text-xs">Day</Label>
              <Select value={newDay} onValueChange={setNewDay}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAY_NAMES.map((name, idx) => (
                    <SelectItem key={idx} value={String(idx)}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Start</Label>
              <Input type="time" value={newStart} onChange={e => setNewStart(e.target.value)} className="w-28" />
            </div>
            <div>
              <Label className="text-xs">End</Label>
              <Input type="time" value={newEnd} onChange={e => setNewEnd(e.target.value)} className="w-28" />
            </div>
            <Button size="sm" onClick={handleAddSlot}>
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Time Off */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <CalendarOff className="h-5 w-5 text-primary" />
            Time Off
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {timeOff.length === 0 && (
            <p className="text-sm text-muted-foreground">No upcoming time off scheduled.</p>
          )}
          {timeOff.map(to => (
            <div key={to.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div>
                <p className="text-sm font-medium">
                  {new Date(to.start_at).toLocaleDateString()} – {new Date(to.end_at).toLocaleDateString()}
                </p>
                {to.reason && <p className="text-xs text-muted-foreground">{to.reason}</p>}
              </div>
              <Button variant="ghost" size="icon" onClick={() => removeTimeOff(to.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-4 border-t">
            <div>
              <Label className="text-xs">From</Label>
              <Input type="date" value={offStart} onChange={e => setOffStart(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs">To</Label>
              <Input type="date" value={offEnd} onChange={e => setOffEnd(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs">Reason</Label>
              <Input value={offReason} onChange={e => setOffReason(e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <Button size="sm" onClick={handleAddTimeOff} disabled={!offStart || !offEnd}>
            <Plus className="h-4 w-4 mr-1" /> Add Time Off
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
