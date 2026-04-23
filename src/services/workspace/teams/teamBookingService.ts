
export interface TeamBooking {
  id: string;
  team_id: string;
  workspace_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  seat_ids: string[];
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  total_amount: number;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  workspace_id: string;
  member_count: number;
  preferred_seating?: string;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: 'leader' | 'member';
  joined_at: string;
}

class TeamBookingService {
  // Mock methods since the team_bookings table doesn't exist yet
  async getTeamBookings(teamId: string): Promise<TeamBooking[]> {
    console.log('Mock: Getting team bookings for team:', teamId);
    
    return Array.from({ length: 5 }, (_, i) => ({
      id: `booking-${i + 1}`,
      team_id: teamId,
      workspace_id: 'workspace-1',
      booking_date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      start_time: '09:00',
      end_time: '17:00',
      seat_ids: [`seat-${i + 1}`, `seat-${i + 2}`],
      status: i % 2 === 0 ? 'confirmed' : 'pending',
      total_amount: 5000 + (i * 1000),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));
  }

  async createTeamBooking(bookingData: Omit<TeamBooking, 'id' | 'created_at' | 'updated_at'>): Promise<TeamBooking> {
    console.log('Mock: Creating team booking:', bookingData);
    
    return {
      id: 'mock-booking-id',
      ...bookingData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  async updateTeamBooking(bookingId: string, updates: Partial<TeamBooking>): Promise<TeamBooking | null> {
    console.log('Mock: Updating team booking:', bookingId, updates);
    
    return {
      id: bookingId,
      team_id: 'team-1',
      workspace_id: 'workspace-1',
      booking_date: '2024-01-15',
      start_time: '09:00',
      end_time: '17:00',
      seat_ids: ['seat-1', 'seat-2'],
      status: 'confirmed',
      total_amount: 5000,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...updates
    };
  }

  async cancelTeamBooking(bookingId: string): Promise<void> {
    console.log('Mock: Cancelling team booking:', bookingId);
  }

  async getAvailableSeatsForTeam(workspaceId: string, teamSize: number, date: string): Promise<any[]> {
    console.log('Mock: Getting available seats for team:', { workspaceId, teamSize, date });
    
    return Array.from({ length: teamSize }, (_, i) => ({
      id: `seat-${i + 1}`,
      seat_number: `T${i + 1}`,
      seat_type: 'hot_desk',
      hourly_rate: 500,
      amenities: ['wifi', 'power']
    }));
  }

  async getTeams(workspaceId: string): Promise<Team[]> {
    console.log('Mock: Getting teams for workspace:', workspaceId);
    
    return Array.from({ length: 3 }, (_, i) => ({
      id: `team-${i + 1}`,
      name: `Team ${i + 1}`,
      description: `Description for team ${i + 1}`,
      workspace_id: workspaceId,
      member_count: Math.floor(Math.random() * 10) + 3,
      preferred_seating: i % 2 === 0 ? 'clustered' : 'scattered',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));
  }

  async createTeam(teamData: Omit<Team, 'id' | 'created_at' | 'updated_at'>): Promise<Team> {
    console.log('Mock: Creating team:', teamData);
    
    return {
      id: 'mock-team-id',
      ...teamData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  async getTeamMembers(teamId: string): Promise<TeamMember[]> {
    console.log('Mock: Getting team members for team:', teamId);
    
    return Array.from({ length: 5 }, (_, i) => ({
      id: `member-${i + 1}`,
      team_id: teamId,
      user_id: `user-${i + 1}`,
      role: i === 0 ? 'leader' : 'member',
      joined_at: new Date().toISOString()
    }));
  }

  async addTeamMember(teamId: string, userId: string, role: 'leader' | 'member' = 'member'): Promise<TeamMember> {
    console.log('Mock: Adding team member:', { teamId, userId, role });
    
    return {
      id: 'mock-member-id',
      team_id: teamId,
      user_id: userId,
      role,
      joined_at: new Date().toISOString()
    };
  }

  async removeTeamMember(teamId: string, userId: string): Promise<void> {
    console.log('Mock: Removing team member:', { teamId, userId });
  }
}

export const teamBookingService = new TeamBookingService();
