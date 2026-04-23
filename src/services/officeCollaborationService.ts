import { supabase } from '@/integrations/supabase/client';

export class OfficeCollaborationService {
  
  // Start a collaboration session
  static async startSession(documentId: string): Promise<string> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Not authenticated');

    const sessionId = crypto.randomUUID();
    
    const { error } = await supabase
      .from('office_collaboration_sessions')
      .insert({
        document_id: documentId,
        user_id: user.user.id,
        session_id: sessionId,
        is_active: true,
      });

    if (error) throw error;
    return sessionId;
  }

  // End a collaboration session
  static async endSession(sessionId: string): Promise<void> {
    const { error } = await supabase
      .from('office_collaboration_sessions')
      .update({
        is_active: false,
        ended_at: new Date().toISOString(),
      })
      .eq('session_id', sessionId);

    if (error) throw error;
  }

  // Update session activity
  static async updateActivity(sessionId: string, cursorData?: any, selectionData?: any): Promise<void> {
    const { error } = await supabase
      .from('office_collaboration_sessions')
      .update({
        last_activity: new Date().toISOString(),
        cursor_data: cursorData || {},
        selection_data: selectionData || {},
      })
      .eq('session_id', sessionId);

    if (error) throw error;
  }

  // Get active collaborators for a document
  static async getActiveCollaborators(documentId: string) {
    const { data, error } = await supabase
      .from('office_collaboration_sessions')
      .select(`
        *,
        user:profiles!office_collaboration_sessions_user_id_fkey(display_name, avatar_url)
      `)
      .eq('document_id', documentId)
      .eq('is_active', true)
      .gte('last_activity', new Date(Date.now() - 5 * 60 * 1000).toISOString()); // Active in last 5 minutes

    if (error) throw error;
    return data || [];
  }

  // Log document changes
  static async logChange(
    documentId: string,
    sessionId: string,
    operationType: 'insert' | 'delete' | 'format' | 'move' | 'replace',
    operationData: any,
    positionData?: any
  ): Promise<void> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('office_document_changes')
      .insert({
        document_id: documentId,
        user_id: user.user.id,
        session_id: sessionId,
        operation_type: operationType,
        operation_data: operationData,
        position_data: positionData || {},
        applied: true,
      });

    if (error) throw error;
  }

  // Get document changes
  static async getDocumentChanges(documentId: string, limit = 50) {
    const { data, error } = await supabase
      .from('office_document_changes')
      .select(`
        *,
        user:profiles!office_document_changes_user_id_fkey(display_name, avatar_url)
      `)
      .eq('document_id', documentId)
      .order('timestamp_occurred', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  // Add comment
  static async addComment(
    documentId: string,
    content: string,
    positionData?: any,
    parentCommentId?: string
  ): Promise<string> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('office_document_comments')
      .insert({
        document_id: documentId,
        user_id: user.user.id,
        content,
        position_data: positionData || {},
        parent_comment_id: parentCommentId,
      })
      .select('id')
      .single();

    if (error) throw error;
    return data.id;
  }

  // Get comments for a document
  static async getComments(documentId: string) {
    const { data, error } = await supabase
      .from('office_document_comments')
      .select(`
        *,
        user:profiles!office_document_comments_user_id_fkey(display_name, avatar_url),
        replies:office_document_comments!parent_comment_id(
          *,
          user:profiles!office_document_comments_user_id_fkey(display_name, avatar_url)
        )
      `)
      .eq('document_id', documentId)
      .is('parent_comment_id', null)
      .eq('resolved', false)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  // Resolve comment
  static async resolveComment(commentId: string): Promise<void> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('office_document_comments')
      .update({
        resolved: true,
        resolved_by: user.user.id,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', commentId);

    if (error) throw error;
  }
}