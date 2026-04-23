
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface InviteData {
  email: string;
  role: "admin" | "member";
}

interface InviteListProps {
  invites: InviteData[];
  onRemoveInvite: (email: string) => void;
  isSubmitting: boolean;
}

export const InviteList = ({ invites, onRemoveInvite, isSubmitting }: InviteListProps) => {
  return (
    <div className="space-y-2">
      {invites.map((invite) => (
        <div
          key={invite.email}
          className="flex items-center justify-between p-2 bg-muted rounded-md"
        >
          <div>
            <p className="font-medium">{invite.email}</p>
            <div className="flex items-center gap-2">
              <Badge 
                className={
                  invite.role === "admin" 
                    ? "bg-purple-100 text-purple-800 hover:bg-purple-100"
                    : "bg-blue-100 text-blue-800 hover:bg-blue-100"
                }
              >
                {invite.role}
              </Badge>
              {invite.role === "admin" && (
                <p className="text-xs text-muted-foreground">
                  Can manage team and billing
                </p>
              )}
              {invite.role === "member" && (
                <p className="text-xs text-muted-foreground">
                  Can collaborate on workspace
                </p>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemoveInvite(invite.email)}
            disabled={isSubmitting}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
};
