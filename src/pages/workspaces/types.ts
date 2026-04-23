
export type ModuleCategory = 
  | "core"
  | "finance"
  | "hr"
  | "crm"
  | "project_management"
  | "supply_chain"
  | "business"
  | "collaboration"
  | "enterprise";

export type WorkspaceModule = {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  category: ModuleCategory;
  features: string[];
  permissions: Record<string, string[]>;
  aiFeatures?: Record<string, any>;
  requirements?: Record<string, any>;
};

export type WorkspaceModuleId = 
  | "tasks"
  | "documents"
  | "analytics"
  | "helpdesk"
  | "marketplace";

export type WorkspaceTheme = {
  primary_color: string;
  accent_color: string;
  logo_url?: string;
  dark_mode?: boolean;
  custom_css?: string;
  typography?: {
    heading_font: string;
    body_font: string;
  };
  sidebar?: {
    collapsed: boolean;
    position: "left" | "right";
  };
};

export type WorkspacePermission = {
  resource: string;
  action: "create" | "read" | "update" | "delete" | "manage";
  roles: string[];
};

export type WorkspaceActivityLog = {
  id: string;
  workspace_id: string;
  user_id: string | null;
  action: "workspace_created" | "workspace_updated" | "workspace_deleted" | "member_added" | "member_removed" | "member_role_updated" | "settings_updated" | "theme_updated";
  details: any;
  created_at: string;
};

export type WorkspaceInvite = {
  id: string;
  workspace_id: string;
  email: string;
  role: string;
  status: string;
  created_at: string;
  expires_at: string;
};

export type WorkspaceSettings = {
  modules?: Record<WorkspaceModuleId, WorkspaceModule>;
  permissions?: WorkspacePermission[];
  analytics?: {
    enabled: boolean;
    track_users: boolean;
    track_events: boolean;
  };
  preferences?: Record<string, any>;
  setup_progress?: {
    steps: string[];
    current: string;
    completed: string[];
  };
  setup_completed?: boolean;
};

export type Workspace = {
  id: string;
  name: string;
  slug: string;
  status: string;
  is_disable: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  description?: string;
  timezone?: string;
  logo_url?: string;
  settings: WorkspaceSettings;
  theme?: WorkspaceTheme;
};

export type WorkspaceMember = {
  id: string;
  workspace_id: string;
  user_id: string;
  role: string;
  created_at: string;
  updated_at: string;
  profile?: {
    first_name: string | null;
    last_name: string | null;
    email: string | null;
    avatar_url: string | null;
  };
  permissions?: string[];
};

// Helper function to safely parse workspace settings
export const parseWorkspaceSettings = (settings: any): WorkspaceSettings => {
  if (!settings) return {};
  
  if (typeof settings === 'string') {
    try {
      return JSON.parse(settings);
    } catch {
      return {};
    }
  }
  
  if (typeof settings === 'object' && settings !== null) {
    return settings as WorkspaceSettings;
  }
  
  return {};
};

// Helper function to safely convert database workspace to typed Workspace
export const convertToWorkspace = (dbWorkspace: any): Workspace => {
  return {
    id: dbWorkspace.id,
    name: dbWorkspace.name,
    slug: dbWorkspace.slug,
    status: dbWorkspace.status || 'active',
    is_disable: dbWorkspace.is_disable || false,
    created_by: dbWorkspace.created_by || '',
    created_at: dbWorkspace.created_at,
    updated_at: dbWorkspace.updated_at || dbWorkspace.created_at,
    description: dbWorkspace.description || undefined,
    timezone: dbWorkspace.timezone || undefined,
    logo_url: dbWorkspace.logo_url || undefined,
    settings: parseWorkspaceSettings(dbWorkspace.settings),
    theme: dbWorkspace.theme || undefined,
  };
};
