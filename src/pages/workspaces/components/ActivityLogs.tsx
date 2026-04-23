
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity } from "lucide-react";
import type { WorkspaceActivityProps } from "./types";

export const ActivityLogs = ({ logs }: WorkspaceActivityProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Log</CardTitle>
        <CardDescription>Recent activity in your workspace</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {logs?.map((log) => (
            <div key={log.id} className="flex items-start gap-4">
              <Activity className="h-5 w-5 mt-1 text-muted-foreground" />
              <div>
                <p className="text-sm">{log.action.replace(/_/g, " ")}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(log.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
