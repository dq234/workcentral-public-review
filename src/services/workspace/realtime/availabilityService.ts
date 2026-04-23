
import { supabase } from '@/integrations/supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

export interface WorkspaceAvailability {
  workspace_id: string;
  total_capacity: number;
  occupied_seats: number;
  available_seats: number;
  utilization_percentage: number;
  last_updated: string;
}

export interface SeatStatus {
  seat_id: string;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  user_id?: string;
  reserved_until?: string;
  last_updated: string;
}

export interface AreaAvailability {
  area_id: string;
  area_type: 'hot_desk' | 'private_office' | 'meeting_room' | 'phone_booth';
  total_seats: number;
  available_seats: number;
  occupied_seats: number;
  utilization_rate: number;
}

class AvailabilityService {
  private channels: Map<string, RealtimeChannel> = new Map();

  // Mock methods since the actual tables don't exist yet
  async getWorkspaceAvailability(workspaceId: string): Promise<WorkspaceAvailability | null> {
    console.log('Mock: Getting workspace availability for:', workspaceId);
    
    // Return mock data
    return {
      workspace_id: workspaceId,
      total_capacity: 50,
      occupied_seats: 25,
      available_seats: 25,
      utilization_percentage: 50,
      last_updated: new Date().toISOString()
    };
  }

  async getSeatStatuses(workspaceId: string): Promise<SeatStatus[]> {
    console.log('Mock: Getting seat statuses for workspace:', workspaceId);
    
    // Return mock data
    return Array.from({ length: 10 }, (_, i) => ({
      seat_id: `seat-${i + 1}`,
      status: i % 2 === 0 ? 'available' : 'occupied' as 'available' | 'occupied',
      user_id: i % 2 === 0 ? undefined : `user-${i}`,
      last_updated: new Date().toISOString()
    }));
  }

  async getAreaAvailability(workspaceId: string): Promise<AreaAvailability[]> {
    console.log('Mock: Getting area availability for workspace:', workspaceId);
    
    // Return mock data
    return [
      {
        area_id: 'hot-desk-area',
        area_type: 'hot_desk',
        total_seats: 20,
        available_seats: 12,
        occupied_seats: 8,
        utilization_rate: 0.4
      },
      {
        area_id: 'private-office-area',
        area_type: 'private_office',
        total_seats: 15,
        available_seats: 10,
        occupied_seats: 5,
        utilization_rate: 0.33
      }
    ];
  }

  async updateSeatStatus(seatId: string, status: SeatStatus['status'], userId?: string): Promise<void> {
    console.log('Mock: Updating seat status:', { seatId, status, userId });
  }

  async reserveSeat(seatId: string, userId: string, duration: number): Promise<void> {
    console.log('Mock: Reserving seat:', { seatId, userId, duration });
  }

  async releaseSeat(seatId: string): Promise<void> {
    console.log('Mock: Releasing seat:', seatId);
  }

  subscribeToAvailabilityUpdates(
    workspaceId: string,
    callback: (availability: WorkspaceAvailability) => void
  ): () => void {
    console.log('Mock: Subscribing to availability updates for workspace:', workspaceId);
    
    // Return cleanup function
    return () => {
      console.log('Mock: Unsubscribing from availability updates');
    };
  }

  subscribeToSeatUpdates(
    workspaceId: string,
    callback: (seatUpdate: SeatStatus) => void
  ): () => void {
    console.log('Mock: Subscribing to seat updates for workspace:', workspaceId);
    
    // Return cleanup function
    return () => {
      console.log('Mock: Unsubscribing from seat updates');
    };
  }

  subscribeToSpaceAvailability(
    spaceId: string,
    callback: (availability: WorkspaceAvailability) => void
  ): () => void {
    console.log('Mock: Subscribing to space availability for space:', spaceId);
    
    // Return cleanup function
    return () => {
      console.log('Mock: Unsubscribing from space availability');
    };
  }

  cleanup(): void {
    this.channels.forEach((channel) => {
      supabase.removeChannel(channel);
    });
    this.channels.clear();
  }
}

export const availabilityService = new AvailabilityService();
