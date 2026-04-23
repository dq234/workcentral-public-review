
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useWorkspace } from "@/hooks/useWorkspace";
import { parseWorkspaceSettings, WorkspaceSettings } from "../../types";
import { toast } from "sonner";

interface WorkspacePreferencesProps {
  onComplete: () => void;
  userSource?: "direct" | "invite";
}

export const WorkspacePreferences = ({ onComplete, userSource }: WorkspacePreferencesProps) => {
  const { activeWorkspace, updateWorkspace } = useWorkspace();
  const [isUpdating, setIsUpdating] = useState(false);
  
  const [preferences, setPreferences] = useState({
    notifications: {
      email: true,
      desktop: true,
    },
    defaultView: "list" as "list" | "board",
    language: "en",
  });

  const handleSavePreferences = async () => {
    if (!activeWorkspace) return;
    
    setIsUpdating(true);
    try {
      const currentSettings = parseWorkspaceSettings(activeWorkspace.settings);
      const updatedSettings: WorkspaceSettings = {
        ...currentSettings,
        preferences: {
          ...(currentSettings.preferences || {}),
          ...preferences,
        },
        setup_completed: true,
      };

      await updateWorkspace.mutateAsync({
        id: activeWorkspace.id,
        settings: updatedSettings,
      });

      toast.success("Workspace preferences saved successfully!");
      onComplete();
    } catch (error) {
      console.error("Error saving preferences:", error);
      toast.error("Failed to save preferences");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Workspace Preferences</CardTitle>
          <CardDescription>
            Configure your workspace settings and preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="notifications">Notifications</Label>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="email-notifications" className="text-sm font-normal">
                    Email notifications
                  </Label>
                  <Switch
                    id="email-notifications"
                    checked={preferences.notifications.email}
                    onCheckedChange={(checked) =>
                      setPreferences(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, email: checked }
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="desktop-notifications" className="text-sm font-normal">
                    Desktop notifications
                  </Label>
                  <Switch
                    id="desktop-notifications"
                    checked={preferences.notifications.desktop}
                    onCheckedChange={(checked) =>
                      setPreferences(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, desktop: checked }
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="default-view">Default View</Label>
              <Select
                value={preferences.defaultView}
                onValueChange={(value: "list" | "board") =>
                  setPreferences(prev => ({ ...prev, defaultView: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select default view" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="list">List View</SelectItem>
                  <SelectItem value="board">Board View</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Select
                value={preferences.language}
                onValueChange={(value) =>
                  setPreferences(prev => ({ ...prev, language: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSavePreferences} disabled={isUpdating}>
          {isUpdating ? "Saving..." : "Complete Setup"}
        </Button>
      </div>
    </div>
  );
};
