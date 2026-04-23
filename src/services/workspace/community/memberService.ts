import { supabase } from '@/integrations/supabase/client';

export interface MemberProfile {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string;
  bio?: string;
  company?: string;
  location?: string;
  phone?: string;
  position?: string;
  industry?: string;
  interests: string[];
  availability_status: string;
  contact_preferences: any;
  membership_type: string;
  credits_balance: number;
  total_hours_used: number;
  total_visits: number;
  member_since: string;
  is_available_for_networking: boolean;
  created_at: string;
  updated_at: string;
}

export interface MemberCredit {
  id: string;
  user_id: string;
  amount: number;
  transaction_type: 'earned' | 'spent' | 'bonus' | 'refund';
  description: string;
  created_at: string;
}

export interface CheckIn {
  id: string;
  user_id: string;
  coworking_space_id: string;
  seat_id?: string;
  check_in_time: string;
  check_out_time?: string;
  check_in_method: string;
  credits_used: number;
  created_at: string;
}

class MemberService {
  async getMemberProfile(userId: string): Promise<MemberProfile | null> {
    try {
      const { data, error } = await supabase
        .from('member_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // No profile found
        }
        console.error('Error fetching member profile:', error);
        return null;
      }

      if (!data) return null;

      // Map database fields to our interface, using only fields that exist
      return {
        id: data.id,
        user_id: data.user_id,
        display_name: data.bio || 'Member', // Use bio as display_name fallback since display_name doesn't exist
        avatar_url: undefined, // Field doesn't exist in DB
        bio: data.bio,
        company: data.company || '',
        location: undefined, // Field doesn't exist in DB
        phone: undefined, // Field doesn't exist in DB
        position: undefined, // Field doesn't exist in DB
        industry: undefined, // Field doesn't exist in DB
        interests: data.interests || [],
        availability_status: data.availability_status,
        contact_preferences: data.contact_preferences,
        membership_type: data.membership_type,
        credits_balance: data.credits_balance,
        total_hours_used: data.total_hours_used || 0,
        total_visits: data.total_visits || 0,
        member_since: data.created_at, // Use created_at since member_since doesn't exist
        is_available_for_networking: true, // Default value since field doesn't exist in DB
        created_at: data.created_at,
        updated_at: data.updated_at
      };
    } catch (error) {
      console.error('Error in getMemberProfile:', error);
      return null;
    }
  }

  async upsertMemberProfile(profileData: Partial<MemberProfile>): Promise<MemberProfile | null> {
    try {
      const { data, error } = await supabase
        .from('member_profiles')
        .upsert({
          user_id: profileData.user_id!,
          bio: profileData.display_name || profileData.bio, // Store display_name as bio
          company: profileData.company,
          interests: profileData.interests,
          availability_status: profileData.availability_status,
          contact_preferences: profileData.contact_preferences,
          membership_type: profileData.membership_type
        })
        .select()
        .single();

      if (error) throw error;
      return this.getMemberProfile(data.user_id);
    } catch (error) {
      console.error('Error upserting member profile:', error);
      throw error;
    }
  }

  async getMemberCredits(userId: string): Promise<MemberCredit[]> {
    try {
      const { data, error } = await supabase
        .from('member_credits')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(credit => ({
        ...credit,
        transaction_type: credit.transaction_type as 'earned' | 'spent' | 'bonus' | 'refund'
      }));
    } catch (error) {
      console.error('Error fetching member credits:', error);
      return [];
    }
  }

  async addCredits(userId: string, amount: number, description: string, transactionType: 'earned' | 'spent' | 'bonus' | 'refund' = 'earned'): Promise<MemberCredit | null> {
    try {
      const { data, error } = await supabase
        .from('member_credits')
        .insert({
          user_id: userId,
          amount,
          description,
          transaction_type: transactionType
        })
        .select()
        .single();

      if (error) throw error;
      return {
        ...data,
        transaction_type: data.transaction_type as 'earned' | 'spent' | 'bonus' | 'refund'
      };
    } catch (error) {
      console.error('Error adding credits:', error);
      throw error;
    }
  }

  // Mock methods for check-in functionality since the table doesn't exist yet
  async getActiveCheckIn(userId: string): Promise<CheckIn | null> {
    console.log('Mock: Getting active check-in for user:', userId);
    return null;
  }

  async checkIn(checkInData: {
    user_id: string;
    coworking_space_id: string;
    seat_id?: string;
    check_in_method: string;
  }): Promise<CheckIn | null> {
    console.log('Mock: Checking in user:', checkInData);
    return {
      id: 'mock-checkin-id',
      user_id: checkInData.user_id,
      coworking_space_id: checkInData.coworking_space_id,
      seat_id: checkInData.seat_id,
      check_in_time: new Date().toISOString(),
      check_in_method: checkInData.check_in_method,
      credits_used: 0,
      created_at: new Date().toISOString()
    };
  }

  async checkOut(checkInId: string): Promise<CheckIn | null> {
    console.log('Mock: Checking out:', checkInId);
    return null;
  }
}

export const memberService = new MemberService();
