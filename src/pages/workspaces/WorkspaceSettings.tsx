
import { useWorkspace } from "@/hooks/useWorkspace";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings, Users, Activity, Blocks, BarChart3, Brain, Wifi, Rocket } from "lucide-react";
import { GeneralSettings } from "./components/GeneralSettings";
import { MembersSettings } from "./components/MembersSettings";
import { ActivityLogs } from "./components/ActivityLogs";
import { ModuleSettings } from "./components/ModuleSettings";
import { WorkspaceAnalytics } from "@/components/workspaces/WorkspaceAnalytics";
import { AIWorkspaceAssistant } from "@/components/workspaces/AIWorkspaceAssistant";
import { RealTimePresence } from "@/components/workspaces/RealTimePresence";
import { WorkspaceTemplates } from "@/components/workspaces/WorkspaceTemplates";
import { convertToWorkspace } from "./types";

export const WorkspaceSettings = () => {
  const {
    activeWorkspace,
    workspaceMembers,
    workspaceInvites,
    activityLogs,
    isLoading,
    updateWorkspace,
    deleteWorkspace,
    inviteMember,
    updateMemberRole,
    removeMember,
  } = useWorkspace();

  if (isLoading || !activeWorkspace) {
    return <div>Loading...</div>;
  }

  // Convert the database workspace to our typed Workspace
  const typedWorkspace = convertToWorkspace(activeWorkspace);

  return (
    <div className="container mx-auto p-6">
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">General</span>
          </TabsTrigger>
          <TabsTrigger value="members" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Members</span>
          </TabsTrigger>
          <TabsTrigger value="modules" className="flex items-center gap-2">
            <Blocks className="h-4 w-4" />
            <span className="hidden sm:inline">Modules</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Analytics</span>
          </TabsTrigger>
          <TabsTrigger value="ai-assistant" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            <span className="hidden sm:inline">AI Assistant</span>
          </TabsTrigger>
          <TabsTrigger value="presence" className="flex items-center gap-2">
            <Wifi className="h-4 w-4" />
            <span className="hidden sm:inline">Presence</span>
          </TabsTrigger>
          <TabsTrigger value="activity" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            <span className="hidden sm:inline">Activity</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <GeneralSettings
            workspace={typedWorkspace}
            onUpdate={(data) => updateWorkspace.mutate({ id: activeWorkspace.id, ...data })}
            onDelete={deleteWorkspace.mutate}
          />
        </TabsContent>

        <TabsContent value="members">
          <MembersSettings
            members={workspaceMembers || []}
            invites={workspaceInvites || []}
            workspaceId={activeWorkspace.id}
            workspaceName={activeWorkspace.name}
            onInvite={(email) => inviteMember.mutate({ email, workspaceId: activeWorkspace.id })}
            onUpdateRole={(memberId, role) => updateMemberRole.mutate({ memberId, role })}
            onRemove={removeMember.mutate}
          />
        </TabsContent>

        <TabsContent value="modules">
          <ModuleSettings />
        </TabsContent>

        <TabsContent value="analytics">
          <WorkspaceAnalytics />
        </TabsContent>

        <TabsContent value="ai-assistant">
          <AIWorkspaceAssistant />
        </TabsContent>

        <TabsContent value="presence">
          <RealTimePresence />
        </TabsContent>

        <TabsContent value="activity">
          <ActivityLogs logs={activityLogs || []} />
        </TabsContent>
      </Tabs>
    </div>
  );
};
