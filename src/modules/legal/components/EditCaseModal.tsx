import React, { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { useLegalCases, CaseFormData, LegalCase } from '../hooks/useLegalCases';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EditCaseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseData: LegalCase;
  onSuccess: () => void;
}

export const EditCaseModal: React.FC<EditCaseModalProps> = ({
  open,
  onOpenChange,
  caseData,
  onSuccess
}) => {
  const { updateCase, loading } = useLegalCases();
  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<CaseFormData>();
  const [filingDate, setFilingDate] = React.useState<Date>();
  const [hearingDate, setHearingDate] = React.useState<Date>();

  useEffect(() => {
    if (caseData && open) {
      // Populate form with existing data
      reset({
        title: caseData.title,
        case_type: caseData.case_type,
        status: caseData.status,
        priority: caseData.priority,
        description: caseData.description || '',
        opposing_party: caseData.opposing_party || '',
        assigned_counsel: caseData.assigned_counsel || '',
        case_value: caseData.case_value || undefined,
        currency: caseData.currency || 'USD',
        court_jurisdiction: caseData.court_jurisdiction || '',
      });

      // Set dates
      if (caseData.filing_date) {
        setFilingDate(new Date(caseData.filing_date));
      }
      if (caseData.next_hearing) {
        setHearingDate(new Date(caseData.next_hearing));
      }
    }
  }, [caseData, open, reset]);

  const onSubmit = async (data: CaseFormData) => {
    try {
      await updateCase(caseData.id, {
        ...data,
        filing_date: filingDate?.toISOString().split('T')[0],
        next_hearing: hearingDate?.toISOString(),
      });
      onSuccess();
    } catch (error) {
      // Error is handled in the hook
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Case: {caseData.case_number}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Case Title *</Label>
              <Input
                id="title"
                {...register('title', { required: 'Title is required' })}
                placeholder="Enter case title"
              />
              {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="case_type">Case Type *</Label>
              <Select 
                value={watch('case_type')} 
                onValueChange={(value) => setValue('case_type', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select case type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="civil">Civil</SelectItem>
                  <SelectItem value="criminal">Criminal</SelectItem>
                  <SelectItem value="corporate">Corporate</SelectItem>
                  <SelectItem value="employment">Employment</SelectItem>
                  <SelectItem value="intellectual_property">Intellectual Property</SelectItem>
                  <SelectItem value="family">Family Law</SelectItem>
                  <SelectItem value="real_estate">Real Estate</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status *</Label>
              <Select 
                value={watch('status')} 
                onValueChange={(value) => setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                  <SelectItem value="settled">Settled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority *</Label>
              <Select 
                value={watch('priority')} 
                onValueChange={(value) => setValue('priority', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Enter case description"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="opposing_party">Opposing Party</Label>
              <Input
                id="opposing_party"
                {...register('opposing_party')}
                placeholder="Enter opposing party name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assigned_counsel">Assigned Counsel</Label>
              <Input
                id="assigned_counsel"
                {...register('assigned_counsel')}
                placeholder="Enter counsel name"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="case_value">Case Value</Label>
              <Input
                id="case_value"
                type="number"
                step="0.01"
                {...register('case_value', { valueAsNumber: true })}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select 
                value={watch('currency')} 
                onValueChange={(value) => setValue('currency', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                  <SelectItem value="NGN">NGN</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="court_jurisdiction">Court Jurisdiction</Label>
              <Input
                id="court_jurisdiction"
                {...register('court_jurisdiction')}
                placeholder="Enter jurisdiction"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Filing Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !filingDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filingDate ? format(filingDate, "PPP") : <span>Pick filing date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={filingDate}
                    onSelect={setFilingDate}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Next Hearing</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !hearingDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {hearingDate ? format(hearingDate, "PPP") : <span>Pick hearing date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={hearingDate}
                    onSelect={setHearingDate}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Case'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};