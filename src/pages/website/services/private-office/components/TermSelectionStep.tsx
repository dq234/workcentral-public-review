import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CalendarIcon, Check, Percent } from 'lucide-react';
import { format, addMonths } from 'date-fns';
import { cn } from '@/lib/utils';

interface TermSelectionStepProps {
  termMonths: number;
  startDate: Date;
  monthlyRent: number;
  onTermChange: (months: number) => void;
  onStartDateChange: (date: Date) => void;
}

const TERM_OPTIONS = [
  { months: 1, label: '1 Month', discount: 0 },
  { months: 3, label: '3 Months', discount: 5 },
  { months: 6, label: '6 Months', discount: 7.5 },
  { months: 12, label: '12 Months', discount: 10, popular: true }
];

const TermSelectionStep: React.FC<TermSelectionStepProps> = ({
  termMonths,
  startDate,
  monthlyRent,
  onTermChange,
  onStartDateChange
}) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(price);
  };

  const calculateTotal = (months: number, discount: number) => {
    const baseTotal = monthlyRent * months;
    const discountAmount = baseTotal * (discount / 100);
    return baseTotal - discountAmount;
  };

  const calculateEndDate = () => {
    return addMonths(startDate, termMonths);
  };

  return (
    <div className="space-y-6">
      {/* Term Selection */}
      <div className="space-y-4">
        <Label className="text-base font-semibold">Select Lease Term</Label>
        <RadioGroup
          value={termMonths.toString()}
          onValueChange={(value) => onTermChange(parseInt(value))}
          className="grid md:grid-cols-2 gap-4"
        >
          {TERM_OPTIONS.map((option) => {
            const total = calculateTotal(option.months, option.discount);
            const isSelected = termMonths === option.months;

            return (
              <div key={option.months} className="relative">
                <RadioGroupItem
                  value={option.months.toString()}
                  id={`term-${option.months}`}
                  className="sr-only"
                />
                <Label
                  htmlFor={`term-${option.months}`}
                  className={cn(
                    'flex flex-col p-4 rounded-lg border-2 cursor-pointer transition-all',
                    isSelected
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{option.label}</span>
                      {option.popular && (
                        <Badge className="bg-primary text-primary-foreground">Popular</Badge>
                      )}
                    </div>
                    {isSelected && (
                      <div className="bg-primary text-primary-foreground rounded-full p-0.5">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="text-lg font-bold">{formatPrice(total)}</p>
                    {option.discount > 0 && (
                      <p className="text-sm text-success flex items-center gap-1">
                        <Percent className="h-3 w-3" />
                        Save {option.discount}%
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {formatPrice(monthlyRent)}/month × {option.months} months
                      {option.discount > 0 && ` - ${option.discount}% discount`}
                    </p>
                  </div>
                </Label>
              </div>
            );
          })}
        </RadioGroup>
      </div>

      {/* Start Date Selection */}
      <div className="space-y-4">
        <Label className="text-base font-semibold">Lease Start Date</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-full justify-start text-left font-normal',
                !startDate && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {startDate ? format(startDate, 'PPP') : 'Select start date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={startDate}
              onSelect={(date) => date && onStartDateChange(date)}
              disabled={(date) => date < new Date()}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Lease Summary */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3">Lease Period Summary</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Start Date:</span>
              <span className="font-medium">{format(startDate, 'PPP')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">End Date:</span>
              <span className="font-medium">{format(calculateEndDate(), 'PPP')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duration:</span>
              <span className="font-medium">{termMonths} month{termMonths > 1 ? 's' : ''}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TermSelectionStep;
