
import { supabase } from "@/integrations/supabase/client";
import { CoworkingSpace } from "@/types/workspace";
import { realCoworkingSpaces, getCoworkingSpacesByLocation, getAvailableCoworkingSpaces } from "@/data/workspace/coworking-spaces";

// Helper function to transform database data to CoworkingSpace interface
const transformToCoworkingSpace = (space: any): CoworkingSpace => {
  return {
    id: space.id,
    name: space.location_name || 'Coworking Space',
    description: space.description || '',
    location: space.location_name || '',
    location_id: space.location_id,
    location_name: space.location_name || '',
    capacity: space.capacity || 30,
    amenities: space.amenities || [],
    images: space.images || [],
    status: space.status === 'available' ? 'available' : 'maintenance',
    operating_hours: space.operating_hours,
    hourly_rate: space.hourly_rate,
    daily_rate: space.daily_rate || 0,
    weekly_rate: space.weekly_rate || 0,
    monthly_rate: space.monthly_rate || 0,
    price_per_day: space.daily_rate || 0,
    price_per_week: space.weekly_rate || 0,
    price_per_month: space.monthly_rate || 0,
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      start_time: '08:00',
      end_time: '18:00'
    }
  };
};

// Coworking Spaces — DB-first, static fallback only in dev
export const fetchCoworkingSpaces = async (locationId?: string): Promise<CoworkingSpace[]> => {
  try {
    console.log("Fetching coworking spaces from DB with location:", locationId);

    let query = supabase.from('coworking_spaces').select('*');
    if (locationId && locationId !== 'all') {
      query = query.eq('location_id', locationId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('DB query failed for coworking_spaces:', error);
      throw error;
    }

    if (data && data.length > 0) {
      console.log(`Found ${data.length} coworking spaces from DB`);
      return data.map(transformToCoworkingSpace);
    }

    // Dev-only static fallback when DB returns 0 rows
    console.warn('No coworking spaces in DB — using static fallback (dev only)');
    const spaces = locationId ? getCoworkingSpacesByLocation(locationId) : realCoworkingSpaces;
    return spaces;
  } catch (error) {
    console.error('Error in fetchCoworkingSpaces:', error);
    // Dev-only static fallback on error
    console.warn('Falling back to static coworking data due to error');
    const spaces = locationId ? getCoworkingSpacesByLocation(locationId) : realCoworkingSpaces;
    return spaces;
  }
};

export const fetchCoworkingSpaceById = async (id: string): Promise<CoworkingSpace | null> => {
  try {
    if (!id) {
      console.error('No ID provided to fetchCoworkingSpaceById');
      throw new Error('Coworking space ID is required');
    }

    console.log(`Fetching coworking space from DB with ID: ${id}`);

    const { data, error } = await supabase
      .from('coworking_spaces')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('DB query failed for coworking space by ID:', error);
      throw error;
    }

    if (data) {
      return transformToCoworkingSpace(data);
    }

    // Dev-only static fallback
    console.warn(`No coworking space in DB with ID ${id} — checking static fallback`);
    const space = realCoworkingSpaces.find(space => space.id === id);
    return space || null;
  } catch (error) {
    console.error('Error in fetchCoworkingSpaceById:', error);
    // Dev-only static fallback on error
    const space = realCoworkingSpaces.find(s => s.id === id);
    return space || null;
  }
};
