
import { supabase } from '@/integrations/supabase/client';

export interface DynamicPricingRule {
  id: string;
  coworking_space_id: string;
  rule_name: string;
  rule_type: 'peak_hours' | 'off_peak' | 'weekend' | 'holiday';
  time_start?: string;
  time_end?: string;
  days_of_week?: number[];
  date_range?: {
    start_date: string;
    end_date: string;
  };
  multiplier: number;
  is_active: boolean;
}

export interface PricingCalculation {
  basePrice: number;
  appliedRules: DynamicPricingRule[];
  finalPrice: number;
  discount?: number;
  savings?: number;
}

export class DynamicPricingService {
  // Mock data for demonstration since the table doesn't exist in the database
  private mockRules: DynamicPricingRule[] = [
    {
      id: '1',
      coworking_space_id: 'space-1',
      rule_name: 'Peak Hours',
      rule_type: 'peak_hours',
      time_start: '09:00',
      time_end: '17:00',
      days_of_week: [1, 2, 3, 4, 5], // Monday to Friday
      multiplier: 1.5,
      is_active: true
    },
    {
      id: '2',
      coworking_space_id: 'space-1',
      rule_name: 'Off Peak Discount',
      rule_type: 'off_peak',
      time_start: '18:00',
      time_end: '08:00',
      multiplier: 0.8,
      is_active: true
    },
    {
      id: '3',
      coworking_space_id: 'space-1',
      rule_name: 'Weekend Discount',
      rule_type: 'weekend',
      days_of_week: [6, 0], // Saturday and Sunday
      multiplier: 0.7,
      is_active: true
    }
  ];

  // Get all active pricing rules for a coworking space
  async getPricingRules(spaceId: string): Promise<DynamicPricingRule[]> {
    try {
      // Since the dynamic_pricing_rules table doesn't exist, return mock data
      // In a real implementation, this would query the database
      console.log('Fetching pricing rules for space:', spaceId);
      
      return this.mockRules.filter(rule => 
        rule.coworking_space_id === spaceId && rule.is_active
      );
    } catch (error) {
      console.error('Error in getPricingRules:', error);
      return [];
    }
  }

  // Calculate dynamic pricing for a specific time slot
  async calculatePrice(
    spaceId: string,
    basePrice: number,
    startTime: string,
    endTime: string,
    bookingDate: string
  ): Promise<PricingCalculation> {
    try {
      const rules = await this.getPricingRules(spaceId);
      const bookingDateTime = new Date(bookingDate);
      const dayOfWeek = bookingDateTime.getDay();

      const applicableRules: DynamicPricingRule[] = [];
      let totalMultiplier = 1.0;

      for (const rule of rules) {
        if (this.isRuleApplicable(rule, startTime, endTime, dayOfWeek, bookingDate)) {
          applicableRules.push(rule);
          totalMultiplier *= rule.multiplier;
        }
      }

      const finalPrice = Math.round(basePrice * totalMultiplier * 100) / 100;
      const savings = basePrice > finalPrice ? basePrice - finalPrice : 0;
      const discount = savings > 0 ? Math.round(((savings / basePrice) * 100) * 100) / 100 : 0;

      return {
        basePrice,
        appliedRules: applicableRules,
        finalPrice,
        discount: discount > 0 ? discount : undefined,
        savings: savings > 0 ? savings : undefined
      };
    } catch (error) {
      console.error('Error calculating dynamic price:', error);
      return {
        basePrice,
        appliedRules: [],
        finalPrice: basePrice
      };
    }
  }

  // Check if a pricing rule applies to the given booking parameters
  private isRuleApplicable(
    rule: DynamicPricingRule,
    startTime: string,
    endTime: string,
    dayOfWeek: number,
    bookingDate: string
  ): boolean {
    // Check day of week
    if (rule.days_of_week && !rule.days_of_week.includes(dayOfWeek)) {
      return false;
    }

    // Check time range
    if (rule.time_start && rule.time_end) {
      const ruleStartTime = this.timeToMinutes(rule.time_start);
      const ruleEndTime = this.timeToMinutes(rule.time_end);
      const bookingStartTime = this.timeToMinutes(startTime);
      const bookingEndTime = this.timeToMinutes(endTime);

      // Check if booking overlaps with rule time range
      const hasOverlap = bookingStartTime < ruleEndTime && bookingEndTime > ruleStartTime;
      if (!hasOverlap) {
        return false;
      }
    }

    // Check date range
    if (rule.date_range) {
      const bookingDateObj = new Date(bookingDate);
      const startDate = new Date(rule.date_range.start_date);
      const endDate = new Date(rule.date_range.end_date);

      if (bookingDateObj < startDate || bookingDateObj > endDate) {
        return false;
      }
    }

    return true;
  }

  // Convert time string (HH:MM) to minutes since midnight
  private timeToMinutes(timeStr: string): number {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  }

  // Get pricing preview for multiple time slots
  async getPricingPreview(
    spaceId: string,
    basePrice: number,
    date: string
  ): Promise<Array<{ time: string; price: number; multiplier: number; rules: string[] }>> {
    try {
      const preview = [];
      const timeSlots = [
        '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'
      ];

      for (const time of timeSlots) {
        const endTime = this.addHours(time, 1);
        const calculation = await this.calculatePrice(spaceId, basePrice, time, endTime, date);
        
        preview.push({
          time,
          price: calculation.finalPrice,
          multiplier: calculation.finalPrice / basePrice,
          rules: calculation.appliedRules.map(rule => rule.rule_name)
        });
      }

      return preview;
    } catch (error) {
      console.error('Error getting pricing preview:', error);
      return [];
    }
  }

  // Add hours to a time string
  private addHours(timeStr: string, hours: number): string {
    const [hour, minute] = timeStr.split(':').map(Number);
    const newHour = (hour + hours) % 24;
    return `${newHour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  }

  // Create a new pricing rule (mock implementation)
  async createPricingRule(rule: Omit<DynamicPricingRule, 'id'>): Promise<DynamicPricingRule | null> {
    try {
      // Mock implementation - in real app this would insert to database
      const newRule: DynamicPricingRule = {
        ...rule,
        id: `rule-${Date.now()}`
      };
      
      this.mockRules.push(newRule);
      console.log('Created pricing rule:', newRule);
      return newRule;
    } catch (error) {
      console.error('Error in createPricingRule:', error);
      return null;
    }
  }

  // Update a pricing rule (mock implementation)
  async updatePricingRule(ruleId: string, updates: Partial<DynamicPricingRule>): Promise<boolean> {
    try {
      // Mock implementation - in real app this would update database
      const ruleIndex = this.mockRules.findIndex(rule => rule.id === ruleId);
      if (ruleIndex !== -1) {
        this.mockRules[ruleIndex] = { ...this.mockRules[ruleIndex], ...updates };
        console.log('Updated pricing rule:', this.mockRules[ruleIndex]);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error in updatePricingRule:', error);
      return false;
    }
  }

  // Delete a pricing rule (mock implementation)
  async deletePricingRule(ruleId: string): Promise<boolean> {
    try {
      // Mock implementation - in real app this would delete from database
      const ruleIndex = this.mockRules.findIndex(rule => rule.id === ruleId);
      if (ruleIndex !== -1) {
        this.mockRules.splice(ruleIndex, 1);
        console.log('Deleted pricing rule:', ruleId);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error in deletePricingRule:', error);
      return false;
    }
  }
}

export const dynamicPricingService = new DynamicPricingService();
