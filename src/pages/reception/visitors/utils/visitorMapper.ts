
import type { Database } from '@/integrations/supabase/types';
import type { Visitor } from '../types';

type PhysicalVisitorRow = Database['public']['Tables']['physical_visitors']['Row'];

export const mapPhysicalVisitorToVisitor = (dbVisitor: PhysicalVisitorRow): Visitor => {
  return {
    id: dbVisitor.id,
    first_name: dbVisitor.first_name || undefined,
    last_name: dbVisitor.last_name || undefined,
    email: dbVisitor.email || undefined,
    phone: dbVisitor.phone || undefined,
    company: dbVisitor.company || undefined,
    purpose: dbVisitor.purpose_of_visit || undefined, // Fix: Map from purpose_of_visit to purpose
    purpose_of_visit: dbVisitor.purpose_of_visit || undefined,
    host_name: dbVisitor.host_name || undefined,
    check_in_time: dbVisitor.check_in_time || undefined,
    check_out_time: dbVisitor.check_out_time || undefined,
    status: (dbVisitor.status as 'checked_in' | 'checked_out' | 'expected') || undefined,
    photo_url: dbVisitor.photo_url || undefined,
    qr_code: dbVisitor.qr_code || undefined,
    visitor_token: dbVisitor.visitor_token || undefined,
    visit_count: dbVisitor.visit_count || undefined,
    metadata: dbVisitor.metadata || undefined,
    created_at: dbVisitor.created_at || undefined,
    first_seen_at: dbVisitor.first_seen_at || undefined,
    last_seen_at: dbVisitor.last_seen_at || undefined,
    is_bot: dbVisitor.is_bot || undefined,
    visitor_type: (dbVisitor.visitor_type as 'business' | 'interview' | 'delivery' | 'service_provider' | 'vip') || undefined,
    badge_number: dbVisitor.badge_number || undefined,
    created_by: dbVisitor.created_by || undefined,
    emergency_contact_name: dbVisitor.emergency_contact_name || undefined,
    emergency_contact_phone: dbVisitor.emergency_contact_phone || undefined,
    notes: dbVisitor.notes || undefined,
    expected_checkout_time: dbVisitor.expected_checkout_time || undefined
  };
};
