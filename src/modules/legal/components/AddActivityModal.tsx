import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AddActivityModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseId: string;
  onSuccess: () => void;
}

interface ActivityFormData {
  activity_type: string;
  title: string;
  description?: string;
  assigned_to?: string;
}

export const AddActivityModal: React.FC<AddActivityModalProps> = ({
  open,
  onOpenChange,
  caseId,
  onSuccess
}) => {
  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<ActivityFormData>();
  const [dueDate, setDueDate] = React.useState<Date>();
  const [loading, setLoading] = React.useState(false);

  const onSubmit = async (data: ActivityFormData) => {
    try {
      setLoading(true);

      const { error } = await supabase
        .from('legal_case_activities')
        .insert([{
          case_id: caseId,
          ...data,
          due_date: dueDate?.toISOString(),
        }]);

      if (error) throw error;

      toast.success('Activity added successfully');
      reset();
      setDueDate(undefined);
      onSuccess();
    } catch (err) {
      console.error('Error adding activity:', err);
      toast.error('Failed to add activity');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    setDueDate(undefined);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Case Activity</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Activity Title *</Label>
            <Input
              id="title"
              {...register('title', { required: 'Title is required' })}
              placeholder="Enter activity title"
            />
            {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="activity_type">Activity Type *</Label>
            <Select onValueChange={(value) => setValue('activity_type', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select activity type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hearing">Court Hearing</SelectItem>
                <SelectItem value="court_date">Court Date</SelectItem>
                <SelectItem value="deadline">Deadline</SelectItem>
                <SelectItem value="filing">Document Filing</SelectItem>
                <SelectItem value="meeting">Client Meeting</SelectItem>
                <SelectItem value="research">Legal Research</SelectItem>
                <SelectItem value="correspondence">Correspondence</SelectItem>
                <SelectItem value="discovery">Discovery</SelectItem>
                <SelectItem value="deposition">Deposition</SelectItem>
                <SelectItem value="mediation">Mediation</SelectItem>
                <SelectItem value="settlement">Settlement Discussion</SelectItem>
                <SelectItem value="task">General Task</SelectItem>
              </SelectContent>
            </Select>
            {errors.activity_type && <p className="text-sm text-red-600">Activity type is required</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Enter activity description"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assigned_to">Assigned To</Label>
            <Input
              id="assigned_to"
              {...register('assigned_to')}
              placeholder="Enter person responsible"
            />
          </div>

          <div className="space-y-2">
            <Label>Due Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !dueDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dueDate ? format(dueDate, "PPP") : <span>Pick due date (optional)</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dueDate}
                  onSelect={setDueDate}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Activity'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};