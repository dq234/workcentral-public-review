
import { supabase } from '@/integrations/supabase/client';

export interface Seat {
  id: string;
  seat_number: string;
  workspace_id: string;
  area_id: string;
  seat_type: 'hot_desk' | 'dedicated_desk' | 'private_office';
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  amenities: string[];
  hourly_rate?: number;
  daily_rate?: number;
  monthly_rate?: number;
  current_user_id?: string;
  reserved_until?: string;
  created_at: string;
  updated_at: string;
}

export interface SeatBooking {
  id: string;
  seat_id: string;
  user_id: string;
  start_time: string;
  end_time: string;
  booking_type: 'hourly' | 'daily' | 'weekly' | 'monthly';
  status: 'active' | 'completed' | 'cancelled';
  amount_paid: number;
  created_at: string;
}

export interface SeatOccupancyStats {
  totalSeats: number;
  occupiedSeats: number;
  availableSeats: number;
  utilizationRate: number;
}

class SeatsService {
  // Mock methods since the seats table doesn't exist yet
  async getWorkspaceSeats(workspaceId: string): Promise<Seat[]> {
    console.log('Mock: Getting seats for workspace:', workspaceId);
    
    // Return mock data
    return Array.from({ length: 20 }, (_, i) => ({
      id: `seat-${i + 1}`,
      seat_number: `S${i + 1}`,
      workspace_id: workspaceId,
      area_id: `area-${Math.floor(i / 5) + 1}`,
      seat_type: i < 10 ? 'hot_desk' : i < 15 ? 'dedicated_desk' : 'private_office',
      status: i % 3 === 0 ? 'occupied' : 'available',
      amenities: ['wifi', 'power_outlet'],
      hourly_rate: 500,
      daily_rate: 3000,
      monthly_rate: 50000,
      current_user_id: i % 3 === 0 ? `user-${i}` : undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));
  }

  async getSeatById(seatId: string): Promise<Seat | null> {
    console.log('Mock: Getting seat by ID:', seatId);
    
    return {
      id: seatId,
      seat_number: 'S1',
      workspace_id: 'workspace-1',
      area_id: 'area-1',
      seat_type: 'hot_desk',
      status: 'available',
      amenities: ['wifi', 'power_outlet'],
      hourly_rate: 500,
      daily_rate: 3000,
      monthly_rate: 50000,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  async getAvailableSeats(workspaceId: string, seatType?: Seat['seat_type']): Promise<Seat[]> {
    console.log('Mock: Getting available seats for workspace:', workspaceId, 'type:', seatType);
    
    const allSeats = await this.getWorkspaceSeats(workspaceId);
    return allSeats.filter(seat => 
      seat.status === 'available' && 
      (!seatType || seat.seat_type === seatType)
    );
  }

  async getSeatOccupancyStats(workspaceId: string): Promise<SeatOccupancyStats> {
    console.log('Mock: Getting seat occupancy stats for workspace:', workspaceId);
    
    const allSeats = await this.getWorkspaceSeats(workspaceId);
    const occupiedSeats = allSeats.filter(seat => seat.status === 'occupied').length;
    const totalSeats = allSeats.length;
    const availableSeats = totalSeats - occupiedSeats;
    
    return {
      totalSeats,
      occupiedSeats,
      availableSeats,
      utilizationRate: totalSeats > 0 ? (occupiedSeats / totalSeats) * 100 : 0
    };
  }

  async bookSeat(seatId: string, userId: string, startTime: string, endTime: string, bookingType: SeatBooking['booking_type']): Promise<SeatBooking> {
    console.log('Mock: Booking seat:', { seatId, userId, startTime, endTime, bookingType });
    
    return {
      id: 'mock-booking-id',
      seat_id: seatId,
      user_id: userId,
      start_time: startTime,
      end_time: endTime,
      booking_type: bookingType,
      status: 'active',
      amount_paid: 3000,
      created_at: new Date().toISOString()
    };
  }

  async getUserBookings(userId: string): Promise<SeatBooking[]> {
    console.log('Mock: Getting user bookings for:', userId);
    
    return [];
  }

  async cancelBooking(bookingId: string): Promise<void> {
    console.log('Mock: Cancelling booking:', bookingId);
  }

  async updateSeatStatus(seatId: string, status: Seat['status'], userId?: string): Promise<void> {
    console.log('Mock: Updating seat status:', { seatId, status, userId });
  }
}

export const seatsService = new SeatsService();
