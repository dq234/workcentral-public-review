import { supabase } from '@/integrations/supabase/client';

export interface Workshop {
  id: string;
  workspace_id: string;
  title: string;
  description?: string;
  instructor_id: string;
  scheduled_at: string;
  duration_minutes: number;
  max_attendees?: number;
  meeting_platform: string;
  meeting_link?: string;
  status: string;
  recording_url?: string;
  created_at: string;
  updated_at: string;
}

export interface LibraryItem {
  id: string;
  workspace_id: string;
  name: string;
  type: string;
  category?: string;
  file_url?: string;
  file_size?: number;
  uploaded_by: string;
  is_public: boolean;
  download_count: number;
  created_at: string;
  updated_at: string;
}

export interface SalesTransaction {
  id: string;
  workspace_id: string;
  customer_id: string;
  course_id?: string;
  amount: number;
  currency: string;
  status: string;
  payment_method?: string;
  payment_reference?: string;
  processed_at?: string;
  created_at: string;
}

export interface StudentSession {
  id: string;
  workspace_id: string;
  user_id: string;
  course_id?: string;
  lesson_id?: string;
  session_start: string;
  session_end?: string;
  pages_viewed: number;
  engagement_score: number;
  device_type?: string;
  ip_address?: string;
}

export class EnhancedLMSService {
  // Workshop Management
  async getWorkshops(workspaceId: string): Promise<Workshop[]> {
    const { data, error } = await supabase
      .from('lms_workshops')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('scheduled_at', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async createWorkshop(workshop: Omit<Workshop, 'id' | 'created_at' | 'updated_at'>): Promise<Workshop> {
    const { data, error } = await supabase
      .from('lms_workshops')
      .insert(workshop)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateWorkshop(id: string, updates: Partial<Workshop>): Promise<Workshop> {
    const { data, error } = await supabase
      .from('lms_workshops')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteWorkshop(id: string): Promise<void> {
    const { error } = await supabase
      .from('lms_workshops')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Library Management
  async getLibraryItems(workspaceId: string): Promise<LibraryItem[]> {
    const { data, error } = await supabase
      .from('lms_library_items')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async uploadLibraryItem(item: Omit<LibraryItem, 'id' | 'created_at' | 'updated_at' | 'download_count'>): Promise<LibraryItem> {
    const { data, error } = await supabase
      .from('lms_library_items')
      .insert({ ...item, download_count: 0 })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteLibraryItem(id: string): Promise<void> {
    const { error } = await supabase
      .from('lms_library_items')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async incrementDownloadCount(id: string): Promise<void> {
    // Mock increment for now
    console.log('Download count incremented for item:', id);
  }

  // Sales Transactions
  async getSalesTransactions(workspaceId: string): Promise<SalesTransaction[]> {
    const { data, error } = await supabase
      .from('lms_sales_transactions')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async createSalesTransaction(transaction: Omit<SalesTransaction, 'id' | 'created_at'>): Promise<SalesTransaction> {
    const { data, error } = await supabase
      .from('lms_sales_transactions')
      .insert(transaction)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateTransactionStatus(id: string, status: string, processed_at?: string): Promise<void> {
    const { error } = await supabase
      .from('lms_sales_transactions')
      .update({ status, processed_at })
      .eq('id', id);

    if (error) throw error;
  }

  // Student Analytics
  async trackStudentSession(session: Omit<StudentSession, 'id'>): Promise<StudentSession> {
    const { data, error } = await supabase
      .from('lms_student_sessions')
      .insert(session)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getStudentSessions(workspaceId: string, userId?: string): Promise<StudentSession[]> {
    let query = supabase
      .from('lms_student_sessions')
      .select('*')
      .eq('workspace_id', workspaceId);

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query
      .order('session_start', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async trackContentEngagement(engagement: {
    workspace_id: string;
    content_id: string;
    content_type: string;
    user_id: string;
    engagement_type: string;
    duration?: number;
    progress_percentage?: number;
    metadata?: Record<string, any>;
  }): Promise<void> {
    const { error } = await supabase
      .from('lms_content_engagement')
      .insert(engagement);

    if (error) throw error;
  }

  // Analytics and Reporting
  async getLearningAnalytics(workspaceId: string, timeframe: string = 'current_month'): Promise<any> {
    const { data, error } = await supabase.functions.invoke('lms-analytics', {
      body: { workspace_id: workspaceId, timeframe }
    });

    if (error) throw error;
    return data;
  }

  async getUserProgress(workspaceId: string, userId: string): Promise<any> {
    const { data, error } = await supabase.functions.invoke('user-progress-analytics', {
      body: { workspace_id: workspaceId, user_id: userId }
    });

    if (error) throw error;
    return data;
  }

  async getCourseAnalytics(courseId: string): Promise<any> {
    const { data, error } = await supabase.functions.invoke('course-analytics', {
      body: { course_id: courseId }
    });

    if (error) throw error;
    return data;
  }

  // Real-time Workshop Management
  async getWorkshopAttendance(workshopId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('lms_workshop_attendance')
      .select(`
        *,
        user:profiles!user_id(id, full_name, email)
      `)
      .eq('workshop_id', workshopId);

    if (error) throw error;
    return data || [];
  }

  async registerForWorkshop(workshopId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('lms_workshop_attendance')
      .insert({
        workshop_id: workshopId,
        user_id: userId,
        status: 'registered'
      });

    if (error) throw error;
  }

  async updateAttendanceStatus(attendanceId: string, status: string, joinedAt?: string, leftAt?: string): Promise<void> {
    const { error } = await supabase
      .from('lms_workshop_attendance')
      .update({
        status,
        joined_at: joinedAt,
        left_at: leftAt
      })
      .eq('id', attendanceId);

    if (error) throw error;
  }
}

export const enhancedLMSService = new EnhancedLMSService();