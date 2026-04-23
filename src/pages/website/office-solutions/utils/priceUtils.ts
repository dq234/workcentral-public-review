
import { OfficeSpace, TrainingRoom } from '../types';

// Format price with commas
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
};

// Calculate total price based on space type and duration
export const calculateTotalPrice = (space: OfficeSpace | TrainingRoom, duration: string): number => {
  if ('price' in space && 'monthly' in space.price) {
    // Office space
    switch (duration) {
      case 'monthly': return space.price.monthly;
      case 'quarterly': return space.price.quarterly;
      case 'yearly': return space.price.yearly;
      default: return 0;
    }
  } else if ('price' in space && 'hourly' in space.price) {
    // Training room
    switch (duration) {
      case 'hourly': return space.price.hourly;
      case 'half-day': return space.price.halfDay;
      case 'full-day': return space.price.fullDay;
      default: return 0;
    }
  }
  return 0;
};
