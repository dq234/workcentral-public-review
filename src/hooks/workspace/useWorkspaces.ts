
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../useAuth";
import { fetchMeetingRooms, fetchMeetingRoomById } from "@/services/workspace/meetingRoomService";
import { fetchCoworkingSpaces, fetchCoworkingSpaceById } from "@/services/workspace/coworkingService";
import { fetchOfficesSuites, fetchOfficeSuiteById } from "@/services/workspace/office-suite";
import { fetchUserLeases } from "@/services/workspace/office-suite";
import { fetchUserRoomBookings, createRoomBooking } from "@/services/workspace/booking";
import { fetchUserCoworkingBookings, createCoworkingBooking } from "@/services/workspace/booking";
import { RoomType } from "@/types/workspace";

export const useWorkspaces = () => {
  const { user } = useAuth();

  // Meeting Rooms - fetch all types by default, filter later if needed
  const { data: allMeetingRooms, isLoading: meetingRoomsLoading, error: meetingRoomsError } = useQuery({
    queryKey: ['meeting-rooms'],
    queryFn: () => fetchMeetingRooms(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Filter meeting rooms by type
  const meetingRooms = allMeetingRooms?.filter(room => room.room_type === 'meeting') || [];
  const trainingRooms = allMeetingRooms?.filter(room => room.room_type === 'training') || [];

  // Coworking Spaces
  const { data: coworkingSpaces, isLoading: coworkingLoading, error: coworkingError } = useQuery({
    queryKey: ['coworking-spaces'],
    queryFn: () => fetchCoworkingSpaces(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Office Suites
  const { data: officeSuites, isLoading: officeLoading, error: officeError } = useQuery({
    queryKey: ['office-suites'],
    queryFn: () => fetchOfficesSuites(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // User's leases and bookings (only if user is authenticated)
  const { data: userLeases } = useQuery({
    queryKey: ['user-leases', user?.id],
    queryFn: () => fetchUserLeases(user?.id || ''),
    enabled: !!user?.id,
  });

  const { data: userRoomBookings } = useQuery({
    queryKey: ['user-room-bookings', user?.id],
    queryFn: () => fetchUserRoomBookings(user?.id || ''),
    enabled: !!user?.id,
  });

  const { data: userCoworkingBookings } = useQuery({
    queryKey: ['user-coworking-bookings', user?.id],
    queryFn: () => fetchUserCoworkingBookings(user?.id || ''),
    enabled: !!user?.id,
  });

  return {
    meetingRooms,
    trainingRooms,
    coworkingSpaces,
    officeSuites,
    userLeases,
    userRoomBookings,
    userCoworkingBookings,
    isLoading: meetingRoomsLoading || coworkingLoading || officeLoading,
    error: meetingRoomsError || coworkingError || officeError,
    fetchMeetingRoomById,
    fetchCoworkingSpaceById, 
    fetchOfficeSuiteById,
    createRoomBooking,
    createCoworkingBooking
  };
};
