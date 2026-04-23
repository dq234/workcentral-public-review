
import { ServiceRegistry } from './serviceRegistry';
import { BookingDuration, PricingQuery, PricingResult, ServiceType } from '@/types/booking';

export class PricingCalculator {
  static async calculatePrice(query: PricingQuery): Promise<PricingResult> {
    try {
      const service = await ServiceRegistry.getServiceById(query.serviceId);
      
      if (!service) {
        throw new Error('Service not found');
      }

      let basePrice = 0;
      let duration = query.duration;

      // Calculate base price based on service type and duration
      switch (query.duration) {
        case 'hourly':
          basePrice = service.hourly_rate || 0;
          break;
        case 'half-day':
          basePrice = service.half_day_rate || service.hourly_rate * 4 || 0;
          break;
        case 'full-day':
          basePrice = service.full_day_rate || service.hourly_rate * (service.full_day_hours ?? 10) || 0;
          break;
        case 'daily':
          basePrice = service.daily_rate || service.full_day_rate || 0;
          break;
        case 'weekly':
          basePrice = service.weekly_rate || (service.daily_rate || 0) * 7;
          break;
        case 'monthly':
          basePrice = service.monthly_rate || (service.weekly_rate || 0) * 4;
          break;
        default:
          basePrice = service.hourly_rate || 0;
      }

      // Apply any discounts (for now, no discounts)
      const discount = 0;
      const discountedPrice = basePrice - discount;

      const result: PricingResult = {
        basePrice,
        discountedPrice,
        discount,
        currency: 'NGN',
        breakdown: [{
          duration: query.duration,
          rate: basePrice,
          quantity: 1,
          subtotal: basePrice
        }]
      };

      return result;
    } catch (error) {
      console.error('Error calculating price:', error);
      throw error;
    }
  }
}
