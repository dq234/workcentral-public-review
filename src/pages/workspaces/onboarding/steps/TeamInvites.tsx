import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/hooks/useWorkspace";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/loading/LoadingSpinner";
import { InviteForm } from "./team-invites/InviteForm";
import { InviteList } from "./team-invites/InviteList";
import InvitedUserWelcome from "./team-invites/InvitedUserWelcome";

interface TeamInvitesProps {
  onComplete: () => void;
  userSource?: "direct" | "invite";
}

export const TeamInvites = ({ onComplete, userSource = "direct" }: TeamInvitesProps) => {
  const [invites, setInvites] = useState<Array<{ email: string; role: "admin" | "member" }>>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { inviteMember } = useWorkspace();

  const handleAddInvite = (email: string, role: "admin" | "member") => {
    if (invites.find(invite => invite.email === email)) {
      toast.error("This email has already been added to the invite list");
      return;
    }
    setInvites([...invites, { email, role }]);
  };

  const handleRemoveInvite = (email: string) => {
    setInvites(invites.filter(invite => invite.email !== email));
  };

  const handleSubmit = async () => {
    if (invites.length === 0) {
      onComplete();
      return;
    }

    setIsSubmitting(true);
    try {
      await Promise.all(
        invites.map(invite => 
          inviteMember.mutateAsync({
            email: invite.email,
            role: invite.role,
            workspaceId: "current"
          })
        )
      );
      toast.success("Team invites sent successfully");
      onComplete();
    } catch (error) {
      console.error("Error sending invites:", error);
      toast.error("Failed to send some invites. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (userSource === "invite") {
    return <InvitedUserWelcome onComplete={onComplete} />;
  }

  return (
    <div className="space-y-6">
      <InviteForm 
        onAddInvite={handleAddInvite}
        isSubmitting={isSubmitting}
      />

      {invites.length > 0 && (
        <InviteList
          invites={invites}
          onRemoveInvite={handleRemoveInvite}
          isSubmitting={isSubmitting}
        />
      )}

      <div className="flex justify-end space-x-2">
        <Button 
          variant="outline" 
          onClick={onComplete}
          disabled={isSubmitting}
        >
          Skip
        </Button>
        <Button 
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Sending Invites...
            </>
          ) : (
            invites.length > 0 ? "Send Invites" : "Continue"
          )}
        </Button>
      </div>
    </div>
  );
};
