
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useWorkspace } from "@/hooks/useWorkspace";
import { toast } from "sonner";
import { parseWorkspaceSettings, WorkspaceSettings, WorkspaceModuleId, WorkspaceModule } from "../types";

const defaultModules = [
  {
    id: "tasks" as WorkspaceModuleId,
    name: "Task Management",
    description: "Organize and track tasks across your workspace",
    category: "core" as const,
  },
  {
    id: "documents" as WorkspaceModuleId,
    name: "Document Management",
    description: "Store and share documents with your team",
    category: "core" as const,
  },
  {
    id: "analytics" as WorkspaceModuleId,
    name: "Analytics & Reporting",
    description: "Get insights into your workspace performance",
    category: "business" as const,
  },
  {
    id: "helpdesk" as WorkspaceModuleId,
    name: "Help Desk",
    description: "Manage customer support tickets and inquiries",
    category: "collaboration" as const,
  },
  {
    id: "marketplace" as WorkspaceModuleId,
    name: "Marketplace",
    description: "Access to third-party integrations and add-ons",
    category: "enterprise" as const,
  },
];

// Create a properly typed default modules record
const createDefaultModulesRecord = (): Record<WorkspaceModuleId, WorkspaceModule> => {
  const record = {} as Record<WorkspaceModuleId, WorkspaceModule>;
  
  defaultModules.forEach(module => {
    record[module.id] = {
      id: module.id,
      name: module.name,
      description: module.description,
      enabled: false,
      category: module.category,
      features: [],
      permissions: {},
    };
  });
  
  return record;
};

export const ModuleSettings = () => {
  const { activeWorkspace, updateWorkspace } = useWorkspace();
  const [isUpdating, setIsUpdating] = useState(false);

  if (!activeWorkspace) {
    return <div>Loading...</div>;
  }

  const currentSettings = parseWorkspaceSettings(activeWorkspace.settings);
  const defaultModulesRecord = createDefaultModulesRecord();
  const enabledModules = currentSettings.modules || defaultModulesRecord;

  const handleModuleToggle = async (moduleId: WorkspaceModuleId, enabled: boolean) => {
    setIsUpdating(true);
    try {
      const currentModule = enabledModules[moduleId] || defaultModulesRecord[moduleId];
      
      const updatedSettings: WorkspaceSettings = {
        ...currentSettings,
        modules: {
          ...enabledModules,
          [moduleId]: {
            ...currentModule,
            enabled,
          }
        }
      };

      await updateWorkspace.mutateAsync({
        id: activeWorkspace.id,
        settings: updatedSettings
      });

      toast.success(`Module ${enabled ? 'enabled' : 'disabled'} successfully`);
    } catch (error) {
      console.error("Error updating module:", error);
      toast.error("Failed to update module");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Workspace Modules</CardTitle>
        <CardDescription>
          Enable or disable modules to customize your workspace functionality
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {defaultModules.map((module) => {
            const currentModule = enabledModules[module.id];
            const isEnabled = currentModule?.enabled || false;
            
            return (
              <div key={module.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-medium">{module.name}</h3>
                    <Badge variant="secondary">{module.category}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{module.description}</p>
                </div>
                <Switch
                  checked={isEnabled}
                  onCheckedChange={(enabled) => handleModuleToggle(module.id, enabled)}
                  disabled={isUpdating}
                />
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
