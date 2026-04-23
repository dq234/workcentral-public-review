/**
 * @deprecated Use workspace_resources (service_category='meeting_room') instead.
 * This file is kept for backward compatibility with legacy catalogue UI.
 * All new code MUST use workspace_resources table.
 */

import { supabase } from "@/integrations/supabase/client";
import { MeetingRoom, RoomType } from "@/types/workspace";
import { getSampleMeetingRooms } from "./meeting-room/sample-data";

export const fetchMeetingRooms = async (type?: RoomType, locationId?: string): Promise<MeetingRoom[]> => {
  try {
    console.log("Fetching meeting rooms with type:", type, "and location:", locationId);
    
    let query = supabase
      .from('meeting_rooms')
      .select('*');
    
    if (type) {
      console.log(`Applying room type filter: ${type}`);
      query = query.eq('room_type', type);
    }
    
    // Only apply location filter if we have a specific location (not 'all')
    if (locationId && locationId !== 'all') {
      console.log(`Applying location filter: ${locationId}`);
      query = query.eq('location_id', locationId);
    } else {
      console.log('No location filter applied (all locations)');
    }
    
    const { data, error } = await query.order('hourly_rate');
    
    if (error) {
      console.error('Error fetching meeting rooms:', error);
      console.log('Falling back to sample data due to database error');
      return getSampleMeetingRooms(type, locationId);
    }
    
    if (!data || data.length === 0) {
      console.log(`No meeting/training rooms found in database with type: ${type || 'any'} and location: ${locationId || 'any'}`);
      console.log('Using sample meeting room data as fallback');
      return getSampleMeetingRooms(type, locationId);
    }
    
    console.log(`Retrieved ${data.length} meeting/training rooms from database`);
    
    // Transform the data to match our MeetingRoom interface
    const meetingRooms: MeetingRoom[] = data.map(room => ({
      id: room.id,
      name: room.room_name || 'Meeting Room',
      room_name: room.room_name || 'Meeting Room',
      location: room.location_name || 'Unknown Location',
      location_id: room.location_id,
      location_name: room.location_name || 'Unknown Location',
      capacity: room.capacity,
      hourly_rate: room.hourly_rate,
      amenities: Array.isArray(room.amenities) ? room.amenities : [],
      images: Array.isArray(room.images) ? room.images : [],
      description: room.description || '',
      room_type: room.room_type as RoomType,
      availability: typeof room.availability === 'object' && room.availability !== null ? 
        room.availability as Record<string, any> : {},
      equipment: Array.isArray(room.equipment) ? room.equipment : [],
      features: Array.isArray(room.features) ? room.features : [],
      status: room.status || 'available'
    }));
    
    return meetingRooms;
  } catch (error) {
    console.error('Error in fetchMeetingRooms:', error);
    console.log('Error fetching meeting rooms, using sample data');
    return getSampleMeetingRooms(type, locationId);
  }
};

export const fetchMeetingRoomById = async (id: string): Promise<MeetingRoom | null> => {
  try {
    if (!id) {
      console.error('No ID provided to fetchMeetingRoomById');
      throw new Error('Meeting room ID is required');
    }
    
    console.log(`Fetching meeting room with ID: ${id}`);
    
    // Try to fetch from the database first
    const { data, error } = await supabase
      .from('meeting_rooms')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    
    if (error) {
      console.error('Error fetching meeting room from database:', error);
      // Fall back to sample data
      const allSampleRooms = getSampleMeetingRooms();
      const sampleRoom = allSampleRooms.find(room => room.id === id);
      if (sampleRoom) {
        console.log(`Found sample meeting room with ID: ${id}`);
        return sampleRoom;
      }
    }
    
    if (data) {
      console.log(`Found meeting room in database with ID: ${id}`);
      
      // Transform the data to match our MeetingRoom interface
      const meetingRoom: MeetingRoom = {
        id: data.id,
        name: data.room_name || 'Meeting Room',
        room_name: data.room_name || 'Meeting Room',
        location: data.location_name || 'Unknown Location',
        location_id: data.location_id,
        location_name: data.location_name || 'Unknown Location',
        capacity: data.capacity,
        hourly_rate: data.hourly_rate,
        amenities: Array.isArray(data.amenities) ? data.amenities : [],
        images: Array.isArray(data.images) ? data.images : [],
        description: data.description || '',
        room_type: data.room_type as RoomType,
        availability: typeof data.availability === 'object' && data.availability !== null ? 
          data.availability as Record<string, any> : {},
        equipment: Array.isArray(data.equipment) ? data.equipment : [],
        features: Array.isArray(data.features) ? data.features : [],
        status: data.status || 'available'
      };
      
      return meetingRoom;
    }
    
    // If not found in database, check sample data
    console.log(`No meeting room found in database with ID: ${id}, checking sample data`);
    const allSampleRooms = getSampleMeetingRooms();
    const sampleRoom = allSampleRooms.find(room => room.id === id);
    
    if (sampleRoom) {
      console.log(`Found sample meeting room with ID: ${id}`);
      return sampleRoom;
    }
    
    console.log(`No meeting room found with ID: ${id}`);
    return null;
  } catch (error) {
    console.error('Error in fetchMeetingRoomById:', error);
    // Fall back to sample data
    const allSampleRooms = getSampleMeetingRooms();
    const sampleRoom = allSampleRooms.find(room => room.id === id);
    return sampleRoom || null;
  }
};

export const getRoomById = fetchMeetingRoomById;

// Export as a service object for backward compatibility
export const MeetingRoomService = {
  getMeetingRooms: fetchMeetingRooms,
  getMeetingRoomById: fetchMeetingRoomById,
  getRoomById: fetchMeetingRoomById
};
