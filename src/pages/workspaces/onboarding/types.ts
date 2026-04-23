
export type OnboardingStep = "workspace_setup" | "team_invites" | "preferences" | "ai_setup";

export interface WorkspaceSetupData {
  name: string;
  description?: string;
  timezone: string;
  theme?: {
    primary_color: string;
    accent_color: string;
  };
}

export interface TeamInviteData {
  email: string;
  role: "admin" | "member";
}

export interface WorkspacePreferences {
  notifications?: {
    email: boolean;
    desktop: boolean;
  };
  defaultView?: "list" | "board";
  language?: string;
}

export interface OnboardingWizardProps {
  onComplete: () => void;
  userSource?: "direct" | "invite";  // New prop to track how user arrived
}
