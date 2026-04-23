
import { Workspace, WorkspaceMember, WorkspaceInvite, WorkspaceActivityLog } from "../types";

export interface WorkspaceSettingsProps {
  workspace: Workspace;
  onUpdate: (data: Partial<Workspace>) => void;
  onDelete: (id: string) => void;
}

export interface WorkspaceMembersProps {
  members: WorkspaceMember[];
  invites: WorkspaceInvite[];
  workspaceId: string;
  workspaceName: string;
  onInvite: (email: string) => void;
  onUpdateRole: (memberId: string, role: string) => void;
  onRemove: (memberId: string) => void;
}

export interface WorkspaceActivityProps {
  logs: WorkspaceActivityLog[];
}
