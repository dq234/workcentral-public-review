/**
 * @deprecated This hook reads from legacy 'meeting_rooms' table.
 * New code should use workspace_resources + resource_bookings SSOT.
 */

import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ServiceAccess {
  allowed: boolean;
  reason: string;
  requires_payment: boolean;
  addon_price?: number;
  quota_limit?: number;
  current_usage?: number;
}

export interface MeetingRoomService {
  id: string;
  name: string;
  description: string;
  location: string;
  locationId: string;
  capacity: number;
  hourlyRate: number;
  halfDayRate?: number;
  fullDayRate?: number;
  equipment: string[];
  amenities: string[];
  features: string[];
  images: string[];
  status: 'available' | 'unavailable' | 'maintenance';
  fullDayHours?: number;
}

export interface CoworkingService {
  id: string;
  name: string;
  description: string;
  location: string;
  locationId: string;
  capacity: number;
  hourlyRate?: number;
  dailyRate: number;
  weeklyRate: number;
  monthlyRate: number;
  deskType: 'hot-desk' | 'dedicated-desk' | 'private-office';
  amenities: string[];
  features: string[];
  images: string[];
  status: 'available' | 'unavailable' | 'maintenance';
}

export const useEnhancedBookingSystem = () => {
  const [loading, setLoading] = useState(false);

  const getMeetingRooms = async (): Promise<MeetingRoomService[]> => {
    try {
      const { data } = await supabase
        .from('meeting_rooms')
        .select('*')
        .eq('status', 'available');

      return data?.map(room => {
        const fullDayHours = (room as any).full_day_hours ?? 10;
        return {
        id: room.id,
        name: room.room_name || room.id,
        description: room.description || '',
        location: room.location_name,
        locationId: room.location_id,
        capacity: room.capacity,
        hourlyRate: room.hourly_rate,
        halfDayRate: room.hourly_rate * 4, // Calculate half-day rate
        fullDayRate: room.hourly_rate * fullDayHours, // Full day derived from DB full_day_hours
        equipment: room.equipment || [],
        amenities: room.amenities || [],
        features: room.features || [],
        images: room.images || [],
        status: (room.status === 'available' || room.status === 'unavailable' || room.status === 'maintenance') 
          ? room.status as 'available' | 'unavailable' | 'maintenance'
          : 'available',
        fullDayHours: fullDayHours,
      }}) || [];
    } catch (error) {
      console.error('Error fetching meeting rooms:', error);
      return [];
    }
  };

  const getCoworkingSpaces = async (): Promise<CoworkingService[]> => {
    try {
      const { data } = await supabase
        .from('coworking_spaces')
        .select('*')
        .eq('status', 'available');

      return data?.map(space => ({
        id: space.id,
        name: `${space.location_name} - Coworking Space`,
        description: space.description || '',
        location: space.location_name,
        locationId: space.location_id,
        capacity: 50, // Default capacity
        hourlyRate: space.hourly_rate,
        dailyRate: space.daily_rate,
        weeklyRate: space.weekly_rate,
        monthlyRate: space.monthly_rate,
        deskType: 'hot-desk' as const,
        amenities: space.amenities || [],
        features: space.amenities || [], // Using amenities as features for now
        images: space.images || [],
        status: (space.status === 'available' || space.status === 'unavailable' || space.status === 'maintenance') 
          ? space.status as 'available' | 'unavailable' | 'maintenance'
          : 'available'
      })) || [];
    } catch (error) {
      console.error('Error fetching coworking spaces:', error);
      return [];
    }
  };

  const checkServiceAccess = async (serviceTypeId: string, usageHours: number = 1): Promise<ServiceAccess> => {
    try {
      const { data: user } = await supabase.auth.getUser();
      
      if (!user.user) {
        return {
          allowed: false,
          reason: 'Authentication required',
          requires_payment: false
        };
      }

      // Call the Supabase function to check service access
      const { data, error } = await supabase.rpc('check_service_access', {
        p_user_id: user.user.id,
        p_service_type_id: serviceTypeId,
        p_usage_hours: usageHours
      });

      if (error) {
        console.error('Error checking service access:', error);
        return {
          allowed: false,
          reason: 'Error checking access',
          requires_payment: false
        };
      }

      // Parse the response safely with proper type checking
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        const responseData = data as Record<string, any>;
        return {
          allowed: responseData.allowed || false,
          reason: responseData.reason || 'Access denied',
          requires_payment: responseData.requires_payment || false,
          addon_price: responseData.addon_price,
          quota_limit: responseData.quota_limit,
          current_usage: responseData.current_usage
        };
      }

      return {
        allowed: false,
        reason: 'Invalid response',
        requires_payment: false
      };
    } catch (error) {
      console.error('Error in checkServiceAccess:', error);
      return {
        allowed: false,
        reason: 'System error',
        requires_payment: false
      };
    }
  };

  return {
    loading,
    getMeetingRooms,
    getCoworkingSpaces,
    checkServiceAccess
  };
};
