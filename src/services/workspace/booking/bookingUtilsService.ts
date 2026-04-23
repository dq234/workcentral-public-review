
import { format } from 'date-fns';
import { BookingStatus } from '@/types/workspace';

export const generateBookingReference = (): string => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomUUID().substring(0, 8);
  return `BK-${timestamp}-${random}`.toUpperCase();
};

export const calculateBookingDuration = (startTime: string, endTime: string): number => {
  const start = new Date(`1970-01-01T${startTime}:00`);
  const end = new Date(`1970-01-01T${endTime}:00`);
  return (end.getTime() - start.getTime()) / (1000 * 60 * 60); // Convert to hours
};

export const formatBookingDate = (date: string): string => {
  return format(new Date(date), 'EEEE, MMMM d, yyyy');
};

export const formatBookingDates = (startDate: string, endDate: string): string => {
  return `${formatBookingDate(startDate)} - ${formatBookingDate(endDate)}`;
};

export const getBookingStatusColor = (status: BookingStatus): string => {
  switch (status) {
    case 'confirmed':
      return 'text-green-600 bg-green-100';
    case 'pending':
      return 'text-yellow-600 bg-yellow-100';
    case 'cancelled':
      return 'text-red-600 bg-red-100';
    case 'completed':
      return 'text-blue-600 bg-blue-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

export const getBookingStatusText = (status: BookingStatus): string => {
  switch (status) {
    case 'confirmed':
      return 'Confirmed';
    case 'pending':
      return 'Pending';
    case 'cancelled':
      return 'Cancelled';
    case 'completed':
      return 'Completed';
    default:
      return 'Unknown';
  }
};
