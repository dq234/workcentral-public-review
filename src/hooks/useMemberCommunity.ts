
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { memberService, MemberProfile, MemberCredit, CheckIn } from '@/services/workspace/community/memberService';
import { eventsService, CoworkingEvent, EventRegistration } from '@/services/workspace/community/eventsService';

export const useMemberCommunity = () => {
  const { user } = useAuth();
  const [memberProfile, setMemberProfile] = useState<MemberProfile | null>(null);
  const [credits, setCredits] = useState<MemberCredit[]>([]);
  const [activeCheckIn, setActiveCheckIn] = useState<CheckIn | null>(null);
  const [upcomingEvents, setUpcomingEvents] = useState<CoworkingEvent[]>([]);
  const [userRegistrations, setUserRegistrations] = useState<(EventRegistration & { event: CoworkingEvent })[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadMemberData();
    }
  }, [user]);

  const loadMemberData = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      
      const [profile, userCredits, checkIn] = await Promise.all([
        memberService.getMemberProfile(user.id),
        memberService.getMemberCredits(user.id),
        memberService.getActiveCheckIn(user.id)
      ]);

      setMemberProfile(profile);
      setCredits(userCredits);
      setActiveCheckIn(checkIn);
      
      // Mock events data since eventsService might not be implemented yet
      setUpcomingEvents([]);
      setUserRegistrations([]);
    } catch (error) {
      console.error('Error loading member data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createMemberProfile = async (profileData: Partial<MemberProfile>) => {
    if (!user) return null;

    try {
      const profile = await memberService.upsertMemberProfile({
        ...profileData,
        user_id: user.id
      });
      setMemberProfile(profile);
      return profile;
    } catch (error) {
      console.error('Error creating member profile:', error);
      throw error;
    }
  };

  const checkIn = async (coworkingSpaceId: string, seatId?: string) => {
    if (!user) return null;

    try {
      const checkInData = await memberService.checkIn({
        user_id: user.id,
        coworking_space_id: coworkingSpaceId,
        seat_id: seatId,
        check_in_method: 'manual'
      });
      setActiveCheckIn(checkInData);
      await loadMemberData(); // Refresh data
      return checkInData;
    } catch (error) {
      console.error('Error checking in:', error);
      throw error;
    }
  };

  const checkOut = async () => {
    if (!activeCheckIn) return null;

    try {
      const checkOutData = await memberService.checkOut(activeCheckIn.id);
      setActiveCheckIn(null);
      await loadMemberData(); // Refresh data
      return checkOutData;
    } catch (error) {
      console.error('Error checking out:', error);
      throw error;
    }
  };

  const addCredits = async (amount: number, description: string, transactionType: 'earned' | 'spent' = 'earned') => {
    if (!user) return null;

    try {
      const creditTransaction = await memberService.addCredits(user.id, amount, description, transactionType);
      await loadMemberData(); // Refresh data
      return creditTransaction;
    } catch (error) {
      console.error('Error adding credits:', error);
      throw error;
    }
  };

  const registerForEvent = async (eventId: string) => {
    if (!user) return null;

    try {
      // Mock implementation - replace with actual API call when events service is implemented
      console.log('Mock: Registering for event:', eventId);
      return { id: 'mock-registration-id', event_id: eventId, user_id: user.id };
    } catch (error) {
      console.error('Error registering for event:', error);
      throw error;
    }
  };

  const cancelEventRegistration = async (eventId: string) => {
    if (!user) return null;

    try {
      // Mock implementation - replace with actual API call when events service is implemented
      console.log('Mock: Cancelling event registration:', eventId);
      return { id: 'mock-registration-id', event_id: eventId, user_id: user.id };
    } catch (error) {
      console.error('Error cancelling event registration:', error);
      throw error;
    }
  };

  return {
    // Data
    memberProfile,
    credits,
    activeCheckIn,
    upcomingEvents,
    userRegistrations,
    isLoading,

    // Actions
    createMemberProfile,
    checkIn,
    checkOut,
    addCredits,
    registerForEvent,
    cancelEventRegistration,
    refreshData: loadMemberData,

    // Computed
    creditsBalance: memberProfile?.credits_balance || 0,
    totalHoursUsed: memberProfile?.total_hours_used || 0,
    totalVisits: memberProfile?.total_visits || 0,
    membershipType: memberProfile?.membership_type || 'basic',
    isCheckedIn: !!activeCheckIn,
    upcomingEventCount: userRegistrations.filter(reg => 
      new Date(reg.event.start_time) > new Date() && 
      reg.registration_status === 'registered'
    ).length
  };
};
