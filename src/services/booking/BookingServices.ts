/**
 * @deprecated LEGACY KILL-SWITCH ACTIVE — P0B Billing Unification
 * This file previously wrote to biz_reservations, biz_price_books, biz_availability_windows.
 * All writes have been removed. Read-only methods redirect to canonical SSOT (resource_bookings).
 * All new code MUST use create_booking_atomic RPC and resource_bookings table.
 */
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type BookingStatus = Database['public']['Enums']['booking_status'];
type PricingUnit = Database['public']['Enums']['pricing_unit'];
type PaymentStatus = Database['public']['Enums']['payment_status'];

export interface PricingQuote {
  roomId: string;
  unit: PricingUnit;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  currency: string;
}

export interface BookingRequest {
  roomId: string;
  startDatetime: string;
  endDatetime: string;
  unit: PricingUnit;
  quantity?: number;
  guestEmail?: string;
  guestName?: string;
  notes?: string;
}

export interface BookingReservation {
  id: string;
  roomId: string;
  userId?: string;
  guestEmail?: string;
  guestName?: string;
  startDatetime: string;
  endDatetime: string;
  unit: PricingUnit;
  quantity: number;
  totalAmount: number;
  currency: string;
  status: BookingStatus;
  notes?: string;
  metadata: any;
  createdAt: string;
  updatedAt: string;
}

/**
 * @deprecated — Legacy pricing. Use workspace_resources pricing instead.
 */
export class PricingService {
  static async getPrice(_roomId: string, _unit: PricingUnit): Promise<number> {
    console.warn('[DEPRECATED] PricingService.getPrice — use workspace_resources pricing');
    throw new Error('This flow is deprecated. Please use /book or /app/bookings.');
  }

  static async quote(_roomId: string, _unit: PricingUnit, _quantity: number = 1): Promise<PricingQuote> {
    console.warn('[DEPRECATED] PricingService.quote — use workspace_resources pricing');
    throw new Error('This flow is deprecated. Please use /book or /app/bookings.');
  }

  static async calculateDuration(startDatetime: string, endDatetime: string, unit: PricingUnit): Promise<number> {
    // Read-only calculation — safe to keep
    const start = new Date(startDatetime);
    const end = new Date(endDatetime);
    const diffMs = end.getTime() - start.getTime();

    switch (unit) {
      case 'hour': return Math.ceil(diffMs / (1000 * 60 * 60));
      case 'day': return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      case 'week': return Math.ceil(diffMs / (1000 * 60 * 60 * 24 * 7));
      case 'month': return Math.ceil(diffMs / (1000 * 60 * 60 * 24 * 30));
      case 'quarter': return Math.ceil(diffMs / (1000 * 60 * 60 * 24 * 90));
      case 'year': return Math.ceil(diffMs / (1000 * 60 * 60 * 24 * 365));
      default: return 1;
    }
  }
}

/**
 * @deprecated — Legacy availability. Use resource_bookings conflict checks instead.
 */
export class AvailabilityService {
  static async checkAvailability(
    _roomId: string, 
    _startDatetime: string, 
    _endDatetime: string
  ): Promise<boolean> {
    console.warn('[DEPRECATED] AvailabilityService.checkAvailability — use resource_bookings');
    throw new Error('This flow is deprecated. Please use /book or /app/bookings.');
  }

  static async getAvailableSlots(
    _roomId: string, 
    _date: string, 
    _unit: PricingUnit = 'hour'
  ): Promise<Array<{ start: string; end: string }>> {
    console.warn('[DEPRECATED] AvailabilityService.getAvailableSlots — use resource_bookings');
    return [];
  }
}

/**
 * @deprecated — WRITE KILL-SWITCH ACTIVE. 
 * All INSERT/UPDATE to biz_reservations removed.
 * Use create_booking_atomic RPC instead.
 */
export class ReservationsService {
  static async create(_request: BookingRequest): Promise<BookingReservation> {
    console.error('[KILL-SWITCH] ReservationsService.create blocked — use create_booking_atomic RPC');
    throw new Error('This booking flow is deprecated. Please use /book or /app/bookings for new reservations.');
  }

  static async getById(id: string): Promise<BookingReservation | null> {
    // Read-only — redirect to resource_bookings
    const { data, error } = await supabase
      .from('resource_bookings')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      console.error('Error fetching booking:', error);
      return null;
    }

    return {
      id: data.id,
      roomId: data.resource_id || '',
      userId: data.created_by || undefined,
      guestEmail: data.guest_email || undefined,
      guestName: data.guest_name || undefined,
      startDatetime: data.start_date || '',
      endDatetime: data.end_date || '',
      unit: (data.duration_type as PricingUnit) || 'hour',
      quantity: data.duration_value || 1,
      totalAmount: data.total_amount || 0,
      currency: 'NGN',
      status: data.status as BookingStatus,
      notes: data.notes || undefined,
      metadata: {},
      createdAt: data.created_at || '',
      updatedAt: data.updated_at || ''
    };
  }

  static async updateStatus(_id: string, _status: BookingStatus): Promise<void> {
    console.error('[KILL-SWITCH] ReservationsService.updateStatus blocked — use resource_bookings directly');
    throw new Error('This flow is deprecated. Please use /app/bookings to manage reservations.');
  }

  static async getUserReservations(userId: string): Promise<BookingReservation[]> {
    // Read-only — redirect to resource_bookings (SSOT)
    const { data, error } = await supabase
      .from('resource_bookings')
      .select('*')
      .eq('created_by', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user bookings:', error);
      return [];
    }

    return (data || []).map(item => ({
      id: item.id,
      roomId: item.resource_id || '',
      userId: item.created_by || undefined,
      guestEmail: item.guest_email || undefined,
      guestName: item.guest_name || undefined,
      startDatetime: item.start_date || '',
      endDatetime: item.end_date || '',
      unit: (item.duration_type as PricingUnit) || 'hour',
      quantity: item.duration_value || 1,
      totalAmount: item.total_amount || 0,
      currency: 'NGN',
      status: item.status as BookingStatus,
      notes: item.notes || undefined,
      metadata: {},
      createdAt: item.created_at || '',
      updatedAt: item.updated_at || ''
    }));
  }
}

/**
 * @deprecated — WRITE KILL-SWITCH ACTIVE.
 * Payment creation blocked. Use booking_payments via resource_bookings flow.
 */
export class BookingPaymentsService {
  static async createPayment(
    _reservationId: string, 
    _amount: number, 
    _paymentMethod: string = 'paystack'
  ): Promise<string> {
    console.error('[KILL-SWITCH] BookingPaymentsService.createPayment blocked');
    throw new Error('This payment flow is deprecated. Please use /book or /app/bookings.');
  }

  static async updatePaymentStatus(
    _paymentReference: string, 
    _status: PaymentStatus, 
    _gatewayResponse?: any
  ): Promise<void> {
    console.error('[KILL-SWITCH] BookingPaymentsService.updatePaymentStatus blocked');
    throw new Error('This payment flow is deprecated. Please use the canonical payment webhook.');
  }
}
