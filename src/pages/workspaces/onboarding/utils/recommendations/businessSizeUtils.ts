
import { BusinessSizeFactors } from './types';

// Get business size factor for pricing adjustments
export const businessSizeFactors: BusinessSizeFactors = {
  "1-10": 1,
  "11-50": 1.5,
  "51-200": 2.25,
  "201-1000": 3,
  "1000+": 5,
};

export const getBusinessSizeFactor = (size: string): number => {
  return businessSizeFactors[size] || 1;
};
