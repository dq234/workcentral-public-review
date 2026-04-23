import React from 'react';
import { UnifiedSettingsManager } from '@/components/settings/UnifiedSettingsManager';
import { useAuth } from '@/hooks/useAuth';
import { Settings } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const workspaceId = user?.user_metadata?.workspace_id;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 space-y-6">
        {/* Gradient Hero Header */}
        <div className="rounded-2xl border border-border/50 bg-gradient-to-r from-primary/10 via-secondary/5 to-background p-6 backdrop-blur-sm shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
              <Settings className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Settings
              </h1>
              <p className="text-muted-foreground">Manage your account, preferences, and workspace configuration</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm overflow-hidden">
          <UnifiedSettingsManager 
            workspaceId={workspaceId}
            defaultCategory="personal"
          />
        </div>
      </div>
    </div>
  );
};
