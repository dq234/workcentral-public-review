// Collaboration Module Types

export interface CollabChannel {
  id: string;
  workspace_id: string;
  hub_id?: string | null;
  name: string;
  description?: string | null;
  is_private: boolean;
  is_archived: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CollabMessage {
  id: string;
  workspace_id: string;
  channel_id: string;
  parent_message_id?: string | null;
  sender_id: string;
  content: string;
  message_type: 'text' | 'system' | 'file';
  is_pinned: boolean;
  metadata?: Record<string, any> | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  sender?: {
    id: string;
    full_name?: string;
    avatar_url?: string;
  };
  reactions?: CollabReaction[];
  attachments?: CollabAttachment[];
  reply_count?: number;
}

export interface CollabReaction {
  id: string;
  message_id?: string;
  user_id: string;
  emoji: string;
  created_at?: string;
}

export interface CollabChannelMember {
  id: string;
  channel_id: string;
  user_id: string;
  role: 'member' | 'moderator' | 'admin';
  joined_at: string;
}

export interface CollabMessageRead {
  id: string;
  channel_id: string;
  user_id: string;
  last_read_at: string;
  last_read_message_id?: string | null;
}

export interface CollabAttachment {
  id: string;
  message_id: string;
  storage_bucket: string;
  storage_path: string;
  file_name: string;
  file_size: number;
  mime_type?: string | null;
  created_by: string;
  created_at: string;
}

// Drive Types
export interface DriveFolder {
  id: string;
  workspace_id: string;
  parent_id?: string | null;
  name: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface DriveItem {
  id: string;
  workspace_id: string;
  folder_id?: string | null;
  type: 'file' | 'doc' | 'sheet' | 'slide' | 'link';
  title: string;
  storage_bucket?: string | null;
  storage_path?: string | null;
  file_name?: string | null;
  file_size: number;
  mime_type?: string | null;
  tags: string[];
  linked_workspace_document_id?: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface DriveVersion {
  id: string;
  item_id: string;
  version: number;
  storage_path?: string | null;
  file_size: number;
  created_by: string;
  created_at: string;
}

// Docs Types
export interface CollabDoc {
  id: string;
  workspace_id: string;
  title: string;
  content: Record<string, any>;
  status: 'active' | 'archived' | 'draft';
  created_by: string;
  last_edited_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocComment {
  id: string;
  doc_id: string;
  body: string;
  anchor?: Record<string, any> | null;
  created_by: string;
  created_at: string;
  // Joined
  user?: {
    id: string;
    full_name?: string;
    avatar_url?: string;
  };
}

// AI Types
export interface AISummaryResponse {
  summary: string;
  actionItems: string[];
  decisions?: string[];
  keyPoints?: string[];
  followUpQuestions?: string[];
}

// View State
export type CollabView = 'chat' | 'drive' | 'docs';

export interface CollabState {
  activeView: CollabView;
  selectedChannelId: string | null;
  selectedFolderId: string | null;
  selectedDocId: string | null;
  threadMessageId: string | null;
}
