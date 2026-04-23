
import { LocationInfo } from '@/types/workspace';

export const getLocationName = (locationId: string): string => {
  const locations = getAvailableLocations();
  const location = locations.find(loc => loc.id === locationId);
  return location?.name || 'Unknown Location';
};

export const getAvailableLocations = (): LocationInfo[] => {
  return [
    {
      id: 'lagos-ilupeju',
      name: 'Ilupeju Hub',
      address: 'Ilupeju Industrial Estate, Lagos',
      city: 'Lagos',
      state: 'Lagos State',
      country: 'Nigeria'
    },
    {
      id: 'lagos-ogunlana',
      name: 'Ogunlana Hub',
      address: 'Ogunlana Drive, Surulere, Lagos',
      city: 'Lagos',
      state: 'Lagos State',
      country: 'Nigeria'
    },
    {
      id: 'alaka-estate-surulere',
      name: 'Alaka Estate Hub',
      address: 'Alaka Estate, Surulere, Lagos',
      city: 'Lagos',
      state: 'Lagos State',
      country: 'Nigeria'
    }
  ];
};

export const formatCurrency = (amount: number, currency: string = 'NGN'): string => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const calculateDuration = (startDate: string, endDate: string): number => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const isDateInPast = (date: string): boolean => {
  const inputDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return inputDate < today;
};

export const isDateInFuture = (date: string): boolean => {
  const inputDate = new Date(date);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return inputDate > today;
};
