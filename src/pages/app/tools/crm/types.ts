
export interface Contact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  status: 'lead' | 'prospect' | 'customer';
  notes?: string;
  created_at: string;
  updated_at?: string;
  user_id: string;
  last_contacted?: string;
  workspace_id?: string;
}

export interface ContactActivity {
  id: string;
  contact_id: string;
  activity_type: 'call' | 'email' | 'meeting' | 'note';
  subject: string;
  details?: string;
  scheduled_at?: string;
  completed_at?: string;
  created_at: string;
  user_id: string;
  action?: string;
  date?: string;
  type?: string;
}

export interface Deal {
  id: string;
  contact_id: string;
  name: string;
  value: number;
  stage: 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost';
  status: 'active' | 'closed';
  expected_close_date?: string;
  notes?: string;
  created_at: string;
  updated_at?: string;
  user_id: string;
  title?: string;
  probability?: number;
  contact?: Contact;
  workspace_id?: string;
}

export interface ContactFormData {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  status: 'lead' | 'prospect' | 'customer';
  notes?: string;
}

export interface DealFormData {
  name: string;
  contact_id: string;
  value: number;
  stage: 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost';
  status: 'active' | 'closed';
  expected_close_date?: Date;
  notes?: string;
  probability?: number;
}

export interface ContactStats {
  total: number;
  leads: number;
  prospects: number;
  customers: number;
  companies: number;
  totalContacts: number;
}

export interface DealStats {
  total: number;
  won: number;
  lost: number;
  pipeline: number;
  totalValue: number;
  totalDeals: number;
  dealsByStage: Record<string, number>;
}

export type SortField = 'name' | 'email' | 'company' | 'status' | 'created_at' | 'last_contacted';

export interface SortOption {
  field: SortField;
  order: 'asc' | 'desc';
}

export interface FilterOptions {
  status?: string;
  company?: string;
  searchQuery?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

export type ActivityType = 'call' | 'email' | 'meeting' | 'note';

// Meeting Rooms and Bookings types
export interface MeetingRoom {
  id: string;
  name: string;
  location: string;
  capacity: number;
  hourly_rate: number;
  amenities: string[];
  description?: string;
  images: string[];
  status: 'available' | 'maintenance' | 'unavailable';
  created_at: string;
  updated_at: string;
}

export interface RoomBooking {
  id: string;
  room_id: string;
  user_id: string;
  booking_reference: string;
  start_time: string;
  end_time: string;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  special_requests?: string;
  created_at: string;
  updated_at: string;
  workspace_id?: string;
  room?: MeetingRoom;
}

// Transaction and Invoice types
export interface Transaction {
  id: string;
  transaction_number: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description?: string;
  transaction_date: string;
  status: 'pending' | 'completed' | 'cancelled';
  reference_number?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  workspace_id?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  category: string;
  data: any;
  read: boolean;
  expires_at?: string;
  created_at: string;
  workspace_id?: string;
}
