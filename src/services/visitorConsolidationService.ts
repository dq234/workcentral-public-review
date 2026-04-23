/**
 * Visitor Data Consolidation Service
 * Aggregates visitor data from multiple tables for unified analytics
 */

import { supabase } from '@/integrations/supabase/client';

export interface ConsolidatedVisitorRecord {
  id: string;
  source: 'reception_visitors' | 'visitor_visits' | 'access_sessions';
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  company?: string;
  visitor_type: string;
  purpose_of_visit: string;
  location_id?: string;
  location_name?: string;
  host_name?: string;
  check_in_time: string;
  check_out_time?: string;
  status: string;
  badge_number?: string;
  duration_minutes?: number;
  created_at: string;
}

export interface VisitorAnalyticsSummary {
  totalVisitors: number;
  activeVisitors: number;
  averageDuration: number;
  byLocation: { location: string; count: number }[];
  byPurpose: { purpose: string; count: number }[];
  byType: { type: string; count: number }[];
  byDay: { date: string; count: number }[];
  peakHours: { hour: number; count: number }[];
  returnVisitorRate: number;
  badgeUtilization: number;
}

/**
 * Fetch all visitor records from multiple sources
 */
export async function getConsolidatedVisitors(
  workspaceId: string,
  dateFrom?: Date,
  dateTo?: Date
): Promise<ConsolidatedVisitorRecord[]> {
  const consolidated: ConsolidatedVisitorRecord[] = [];
  
  const fromDate = dateFrom?.toISOString() || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const toDate = dateTo?.toISOString() || new Date().toISOString();

  // Fetch from reception_visitors
  const { data: receptionVisitors, error: rvError } = await supabase
    .from('reception_visitors')
    .select('*')
    .eq('workspace_id', workspaceId)
    .gte('created_at', fromDate)
    .lte('created_at', toDate)
    .order('created_at', { ascending: false });

  if (!rvError && receptionVisitors) {
    consolidated.push(...receptionVisitors.map(v => ({
      id: v.id,
      source: 'reception_visitors' as const,
      first_name: v.first_name,
      last_name: v.last_name,
      email: v.email || undefined,
      phone: v.phone || undefined,
      company: v.company || undefined,
      visitor_type: v.visitor_type || 'guest',
      purpose_of_visit: v.purpose_of_visit || 'Visit',
      location_name: (v as any).location_context?.locationName,
      host_name: v.host_name || undefined,
      check_in_time: v.check_in_time || v.created_at,
      check_out_time: v.check_out_time || undefined,
      status: v.status,
      badge_number: v.badge_number || undefined,
      duration_minutes: v.check_in_time && v.check_out_time 
        ? Math.floor((new Date(v.check_out_time).getTime() - new Date(v.check_in_time).getTime()) / 60000)
        : undefined,
      created_at: v.created_at
    })));
  }

  // Fetch from visitor_visits
  const { data: visitorVisits, error: vvError } = await supabase
    .from('visitor_visits')
    .select('*, visitor_profiles(*)')
    .gte('created_at', fromDate)
    .lte('created_at', toDate)
    .order('created_at', { ascending: false });

  if (!vvError && visitorVisits) {
    consolidated.push(...visitorVisits.map(v => {
      const profile = v.visitor_profiles as any;
      return {
        id: v.id,
        source: 'visitor_visits' as const,
        first_name: profile?.first_name || 'Unknown',
        last_name: profile?.last_name || 'Visitor',
        email: profile?.email,
        phone: profile?.phone_number,
        company: profile?.company,
        visitor_type: v.visitor_type || 'guest',
        purpose_of_visit: v.purpose_of_visit || 'Visit',
        location_id: v.location_id,
        host_name: v.host_name,
        check_in_time: v.check_in_time || v.created_at,
        check_out_time: v.check_out_time || undefined,
        status: v.status,
        badge_number: v.badge_number,
        duration_minutes: v.check_in_time && v.check_out_time
          ? Math.floor((new Date(v.check_out_time).getTime() - new Date(v.check_in_time).getTime()) / 60000)
          : undefined,
        created_at: v.created_at
      };
    }));
  }

  // Sort by check-in time
  return consolidated.sort((a, b) => 
    new Date(b.check_in_time).getTime() - new Date(a.check_in_time).getTime()
  );
}

/**
 * Generate comprehensive visitor analytics
 */
export async function getVisitorAnalytics(
  workspaceId: string,
  dateFrom?: Date,
  dateTo?: Date
): Promise<VisitorAnalyticsSummary> {
  const visitors = await getConsolidatedVisitors(workspaceId, dateFrom, dateTo);
  
  const activeVisitors = visitors.filter(v => v.status === 'checked_in');
  
  // Calculate average duration for completed visits
  const completedVisits = visitors.filter(v => v.duration_minutes);
  const averageDuration = completedVisits.length > 0
    ? completedVisits.reduce((sum, v) => sum + (v.duration_minutes || 0), 0) / completedVisits.length
    : 0;

  // Group by location
  const locationMap = new Map<string, number>();
  visitors.forEach(v => {
    const loc = v.location_name || v.location_id || 'Unknown';
    locationMap.set(loc, (locationMap.get(loc) || 0) + 1);
  });
  const byLocation = Array.from(locationMap.entries())
    .map(([location, count]) => ({ location, count }))
    .sort((a, b) => b.count - a.count);

  // Group by purpose
  const purposeMap = new Map<string, number>();
  visitors.forEach(v => {
    purposeMap.set(v.purpose_of_visit, (purposeMap.get(v.purpose_of_visit) || 0) + 1);
  });
  const byPurpose = Array.from(purposeMap.entries())
    .map(([purpose, count]) => ({ purpose, count }))
    .sort((a, b) => b.count - a.count);

  // Group by type
  const typeMap = new Map<string, number>();
  visitors.forEach(v => {
    typeMap.set(v.visitor_type, (typeMap.get(v.visitor_type) || 0) + 1);
  });
  const byType = Array.from(typeMap.entries())
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);

  // Group by day
  const dayMap = new Map<string, number>();
  visitors.forEach(v => {
    const date = new Date(v.check_in_time).toISOString().split('T')[0];
    dayMap.set(date, (dayMap.get(date) || 0) + 1);
  });
  const byDay = Array.from(dayMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Peak hours
  const hourMap = new Map<number, number>();
  visitors.forEach(v => {
    const hour = new Date(v.check_in_time).getHours();
    hourMap.set(hour, (hourMap.get(hour) || 0) + 1);
  });
  const peakHours = Array.from(hourMap.entries())
    .map(([hour, count]) => ({ hour, count }))
    .sort((a, b) => b.count - a.count);

  // Return visitor rate
  const emailSet = new Set<string>();
  const returnVisitors = visitors.filter(v => {
    if (!v.email) return false;
    if (emailSet.has(v.email)) return true;
    emailSet.add(v.email);
    return false;
  });
  const returnVisitorRate = visitors.length > 0 
    ? (returnVisitors.length / visitors.length) * 100 
    : 0;

  // Badge utilization
  const visitorsWithBadges = visitors.filter(v => v.badge_number);
  const badgeUtilization = visitors.length > 0
    ? (visitorsWithBadges.length / visitors.length) * 100
    : 0;

  return {
    totalVisitors: visitors.length,
    activeVisitors: activeVisitors.length,
    averageDuration: Math.round(averageDuration),
    byLocation,
    byPurpose,
    byType,
    byDay,
    peakHours,
    returnVisitorRate: Math.round(returnVisitorRate * 10) / 10,
    badgeUtilization: Math.round(badgeUtilization * 10) / 10
  };
}

/**
 * Send host notification when visitor checks in
 */
export async function sendHostNotification(
  visitorData: {
    visitorId: string;
    visitorName: string;
    visitorCompany?: string;
    hostEmail?: string;
    hostName?: string;
    purpose: string;
    checkInTime: string;
  }
): Promise<boolean> {
  try {
    if (!visitorData.hostEmail) {
      console.log('No host email provided, skipping notification');
      return false;
    }

    // Call the edge function
    const { error } = await supabase.functions.invoke('send-reception-notification', {
      body: {
        type: 'visitor_checkin',
        host_email: visitorData.hostEmail,
        host_name: visitorData.hostName || 'Host',
        visitor_name: visitorData.visitorName,
        visitor_company: visitorData.visitorCompany,
        check_in_time: visitorData.checkInTime,
        purpose: visitorData.purpose
      }
    });

    if (error) {
      console.error('Failed to send host notification:', error);
      return false;
    }

    // Log the notification - need to get host_user_id first
    // For now, we'll skip the log if we don't have the host user ID
    console.log('Host notification sent successfully to:', visitorData.hostEmail);
    return true;
  } catch (error) {
    console.error('Error sending host notification:', error);
    return false;
  }
}

/**
 * Generate and store visitor badge
 */
export async function issueVisitorBadge(
  visitorId: string,
  workspaceId: string,
  options?: {
    badgeType?: string;
    accessAreas?: string[];
    validityHours?: number;
  }
): Promise<{ badgeNumber: string; qrCode: string } | null> {
  try {
    const badgeNumber = `B-${new Date().toISOString().split('T')[0].replace(/-/g, '')}-${crypto.randomUUID().substring(0, 6).toUpperCase()}`;
    const validFrom = new Date();
    const validUntil = new Date(validFrom.getTime() + (options?.validityHours || 24) * 60 * 60 * 1000);

    const { data, error } = await supabase
      .from('visitor_badges')
      .insert({
        visitor_id: visitorId,
        workspace_id: workspaceId,
        badge_number: badgeNumber,
        badge_type: options?.badgeType || 'temporary',
        access_areas: options?.accessAreas || ['lobby', 'common-area'],
        valid_from: validFrom.toISOString(),
        valid_until: validUntil.toISOString(),
        is_active: true
      })
      .select()
      .single();

    if (error) throw error;

    // Generate QR code URL for checkout
    const qrCode = `CHECKOUT:${visitorId}:${badgeNumber}`;

    return { badgeNumber, qrCode };
  } catch (error) {
    console.error('Error issuing badge:', error);
    return null;
  }
}

/**
 * Record visitor feedback
 */
export async function recordVisitorFeedback(
  visitId: string,
  feedback: {
    overallRating: number;
    checkinSpeedRating?: number;
    staffHelpfulnessRating?: number;
    facilityRating?: number;
    comments?: string;
  }
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('visitor_feedback')
      .insert({
        visitor_visit_id: visitId,
        overall_rating: feedback.overallRating,
        checkin_speed_rating: feedback.checkinSpeedRating,
        staff_helpfulness_rating: feedback.staffHelpfulnessRating,
        facility_rating: feedback.facilityRating,
        comments: feedback.comments,
        submitted_at: new Date().toISOString()
      });

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error recording feedback:', error);
    return false;
  }
}
