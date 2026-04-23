export interface Document {
  id: string;
  title: string;
  type: DocumentType;
  content: string | object;
  workspace_id: string;
  folder_id?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  last_accessed?: string;
  sharing_settings: SharingSettings;
  collaboration_data: CollaborationData;
  metadata: DocumentMetadata;
}

export type DocumentType = 'text' | 'spreadsheet' | 'presentation' | 'form' | 'pdf';

export interface SharingSettings {
  access_level: 'private' | 'workspace' | 'public' | 'custom';
  permissions: DocumentPermission[];
  link_settings?: {
    can_view: boolean;
    can_edit: boolean;
    can_comment: boolean;
    expires_at?: string;
  };
}

export interface DocumentPermission {
  user_id?: string;
  email?: string;
  role: 'viewer' | 'commenter' | 'editor' | 'owner';
  granted_at: string;
  granted_by: string;
}

export interface CollaborationData {
  active_collaborators: ActiveCollaborator[];
  recent_changes: DocumentChange[];
  comments: DocumentComment[];
  suggestions: DocumentSuggestion[];
}

export interface ActiveCollaborator {
  user_id: string;
  user_name: string;
  user_avatar?: string;
  cursor_position?: any;
  selection_range?: any;
  last_seen: string;
  is_editing: boolean;
}

export interface DocumentChange {
  id: string;
  user_id: string;
  timestamp: string;
  operation: 'insert' | 'delete' | 'format' | 'move';
  data: any;
  applied: boolean;
}

export interface DocumentComment {
  id: string;
  user_id: string;
  user_name: string;
  content: string;
  position: any;
  thread_id?: string;
  created_at: string;
  resolved: boolean;
  replies: DocumentComment[];
}

export interface DocumentSuggestion {
  id: string;
  user_id: string;
  type: 'edit' | 'comment' | 'format';
  content: string;
  original_content: string;
  position: any;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
}

export interface DocumentMetadata {
  version: number;
  word_count?: number;
  page_count?: number;
  size_bytes: number;
  language?: string;
  tags: string[];
  template_id?: string;
  export_formats: string[];
}

export interface Folder {
  id: string;
  name: string;
  description?: string;
  parent_id?: string;
  workspace_id: string;
  created_by: string;
  created_at: string;
  sharing_settings: SharingSettings;
  color?: string;
  icon?: string;
}

export interface OfficeApp {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  document_type: DocumentType;
  route: string;
  features: string[];
  templates: DocumentTemplate[];
}

export interface DocumentTemplate {
  id: string;
  name: string;
  description: string;
  preview_url?: string;
  document_type: DocumentType;
  category: string;
  content: any;
  metadata: {
    author: string;
    created_at: string;
    usage_count: number;
    tags: string[];
  };
}

export interface RealtimeSession {
  document_id: string;
  user_id: string;
  session_id: string;
  started_at: string;
  last_activity: string;
  cursor_data?: any;
  selection_data?: any;
}