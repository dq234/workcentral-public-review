/**
 * Private Office Lease Picker
 * Tenure-first, date-only lease configuration for private offices.
 * NO time slots, NO hourly durations, NO partial-day availability.
 */
import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Building2, CalendarIcon, CheckCircle2, ArrowRight } from 'lucide-react';
import { addMonths, addDays, format } from 'date-fns';
import { motion } from 'framer-motion';
import {
  fetchTenurePolicies,
  calculatePrivateOfficePriceSync,
  type TenurePolicy,
  type PrivateOfficeTenure,
} from '@/config/privateOfficePricingPolicy';
import { DurationInfo } from './ResourceBookingWizard';

interface PrivateOfficeLeasePickerProps {
  monthlyRate: number;
  dailyRate?: number; // From workspace_resources.daily_rate (location-specific)
  suiteName: string;
  availableFrom?: string; // ISO date — earliest start
  onLeaseConfigured: (
    tenure: PrivateOfficeTenure,
    startDate: Date,
    endDate: Date,
    durationInfo: DurationInfo
  ) => void;
}

const TENURE_TO_DURATION_TYPE: Record<PrivateOfficeTenure, DurationInfo['type']> = {
  daily: 'daily',
  monthly: 'monthly',
  quarterly: 'quarterly',
  bi_annual: 'half-yearly',
  annual: 'yearly',
};

export const PrivateOfficeLeasePicker: React.FC<PrivateOfficeLeasePickerProps> = ({
  monthlyRate,
  dailyRate,
  suiteName,
  availableFrom,
  onLeaseConfigured,
}) => {
  const [policies, setPolicies] = useState<TenurePolicy[]>([]);
  const [selectedTenure, setSelectedTenure] = useState<PrivateOfficeTenure | null>(null);
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);

  useEffect(() => {
    fetchTenurePolicies().then(setPolicies);
  }, []);

  // Earliest selectable date
  const minDate = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    if (availableFrom) {
      const avail = new Date(availableFrom);
      avail.setHours(0, 0, 0, 0);
      return avail > tomorrow ? avail : tomorrow;
    }
    return tomorrow;
  }, [availableFrom]);

  // Compute end date from tenure + start
  const endDate = useMemo(() => {
    if (!startDate || !selectedTenure) return null;
    const policy = policies.find(p => p.tenure === selectedTenure);
    if (!policy) return null;
    if (selectedTenure === 'daily') {
      return addDays(startDate, 1);
    }
    return addMonths(startDate, policy.months_equivalent);
  }, [startDate, selectedTenure, policies]);

  // Price breakdown
  const priceResult = useMemo(() => {
    if (!selectedTenure) return null;
    try {
      if (selectedTenure === 'daily' && dailyRate) {
        // Use the DB daily_rate directly instead of deriving from monthly
        return {
          subtotal: dailyRate,
          discount: 0,
          total: dailyRate,
          tenure: 'daily' as PrivateOfficeTenure,
          monthsEquivalent: 1/30,
          discountRate: 0,
          breakdown: { monthlyRate, months: 1/30, grossAmount: dailyRate, discountAmount: 0, netAmount: dailyRate },
        };
      }
      return calculatePrivateOfficePriceSync(monthlyRate, selectedTenure, 1);
    } catch {
      return null;
    }
  }, [monthlyRate, dailyRate, selectedTenure]);

  const canProceed = selectedTenure && startDate && endDate;

  const handleContinue = () => {
    if (!selectedTenure || !startDate || !endDate) return;
    const durationType = TENURE_TO_DURATION_TYPE[selectedTenure];
    onLeaseConfigured(selectedTenure, startDate, endDate, { type: durationType, value: 1 });
  };

  // Active tenure policies (sorted)
  const activePolicies = policies.filter(p => p.is_active).sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="space-y-6">
      {/* Section 1: Tenure Selection */}
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            Select Lease Duration
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Choose how long you want to lease {suiteName}
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {activePolicies.map((policy) => {
              const isSelected = selectedTenure === policy.tenure;
              const result = (policy.tenure === 'daily' && dailyRate)
                ? { total: dailyRate, discountRate: 0 } as any
                : calculatePrivateOfficePriceSync(monthlyRate, policy.tenure, 1);
              return (
                <motion.button
                  key={policy.tenure}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedTenure(policy.tenure)}
                  className={cn(
                    'relative flex flex-col items-center p-4 rounded-xl border-2 transition-all text-center',
                    isSelected
                      ? 'border-primary bg-primary/5 shadow-md ring-2 ring-primary/20'
                      : 'border-border hover:border-primary/40 hover:shadow-sm'
                  )}
                >
                  <span className="font-semibold text-sm">{policy.label}</span>
                  <span className="text-lg font-bold text-primary mt-1">
                    ₦{result.total.toLocaleString()}
                  </span>
                  {policy.discount_rate > 0 && (
                    <Badge variant="secondary" className="mt-2 text-xs">
                      Save {(policy.discount_rate * 100)}%
                    </Badge>
                  )}
                  {isSelected && (
                    <CheckCircle2 className="absolute top-2 right-2 h-4 w-4 text-primary" />
                  )}
                </motion.button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Start Date (date-only calendar) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-primary" />
            Select Lease Start Date
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Choose when your lease begins. The end date is calculated automatically.
          </p>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={startDate}
            onSelect={setStartDate}
            disabled={(date) => date < minDate}
            className={cn('p-3 pointer-events-auto w-full')}
          />
        </CardContent>
      </Card>

      {/* Section 3: Computed Lease Summary */}
      {canProceed && priceResult && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-2 border-primary/30 bg-primary/5">
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                Lease Summary
              </h3>
              <div className="grid grid-cols-2 gap-y-3 text-sm">
                <span className="text-muted-foreground">Suite</span>
                <span className="font-medium text-right">{suiteName}</span>

                <span className="text-muted-foreground">Lease Type</span>
                <span className="font-medium text-right capitalize">
                  {activePolicies.find(p => p.tenure === selectedTenure)?.label}
                </span>

                <span className="text-muted-foreground">Lease Start</span>
                <span className="font-medium text-right">
                  {format(startDate!, 'd MMMM yyyy')}
                </span>

                <span className="text-muted-foreground">Lease End</span>
                <span className="font-medium text-right">
                  {format(endDate!, 'd MMMM yyyy')}
                </span>

                {priceResult.discountRate > 0 && (
                  <>
                    <span className="text-muted-foreground">Base Price</span>
                    <span className="font-medium text-right line-through text-muted-foreground">
                      ₦{priceResult.subtotal.toLocaleString()}
                    </span>
                    <span className="text-muted-foreground">Discount</span>
                    <span className="font-medium text-right text-primary">
                      −₦{priceResult.discount.toLocaleString()} ({priceResult.discountRate * 100}%)
                    </span>
                  </>
                )}

                <div className="col-span-2 border-t pt-3 mt-2 flex justify-between items-center">
                  <span className="font-semibold text-base">Total</span>
                  <span className="text-xl font-bold text-primary">
                    ₦{priceResult.total.toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Section 4: CTA */}
      <Button
        onClick={handleContinue}
        disabled={!canProceed}
        className="w-full"
        size="lg"
      >
        Continue to Add-ons
        <ArrowRight className="h-4 w-4 ml-2" />
      </Button>
    </div>
  );
};
