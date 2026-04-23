
import { MeetingRoom, RoomType } from "@/types/workspace";
import { alakaRooms } from "./alaka-rooms";

// Sample meeting rooms for when no database data is found
export const getSampleMeetingRooms = (type?: RoomType, locationId?: string): MeetingRoom[] => {
  console.log(`Getting sample meeting rooms for type: ${type}, location: ${locationId}`);
  
  // All sample rooms
  const allSampleRooms: MeetingRoom[] = [
    ...alakaRooms,
    // Add more sample rooms for other locations here if needed
  ];

  let filteredRooms = allSampleRooms;

  // Filter by location if specified
  if (locationId && locationId !== 'all') {
    console.log(`Filtering rooms by location: ${locationId}`);
    filteredRooms = filteredRooms.filter(room => room.location_id === locationId);
    console.log(`Found ${filteredRooms.length} rooms for location ${locationId}`);
  }

  // Filter by room type if specified
  if (type) {
    console.log(`Filtering rooms by type: ${type}`);
    filteredRooms = filteredRooms.filter(room => room.room_type === type);
    console.log(`Found ${filteredRooms.length} rooms for type ${type}`);
  }

  console.log(`Returning ${filteredRooms.length} sample meeting rooms`);
  return filteredRooms;
};
