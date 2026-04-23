
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Clock, XCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Invite } from "../types";

type PendingInvitesProps = {
  invites: Invite[];
};

export const PendingInvites = ({ invites }: PendingInvitesProps) => {
  const queryClient = useQueryClient();

  const cancelInvite = useMutation({
    mutationFn: async (inviteId: string) => {
      const { error } = await supabase
        .from("invites")
        .update({ status: "cancelled" })
        .eq("id", inviteId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-invites"] });
      toast.success("Invitation cancelled successfully");
    },
    onError: (error) => {
      console.error("Error cancelling invite:", error);
      toast.error("Failed to cancel invitation");
    },
  });

  if (!invites || invites.length === 0) return null;

  const getInviteStatus = (invite: Invite) => {
    const now = new Date();
    const expiresAt = new Date(invite.expires_at);
    
    if (now > expiresAt) {
      return {
        label: "Expired",
        variant: "destructive" as const,
        icon: <AlertCircle className="h-4 w-4" />,
        tooltip: "This invitation has expired"
      };
    }

    // Check if invitation expires in less than 24 hours
    const hoursLeft = Math.floor((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60));
    if (hoursLeft < 24) {
      return {
        label: "Expiring Soon",
        variant: "secondary" as const,
        icon: <Clock className="h-4 w-4" />,
        tooltip: `Expires in ${hoursLeft} hours`
      };
    }

    return {
      label: "Pending",
      variant: "secondary" as const,
      tooltip: `Expires on ${format(expiresAt, 'PPP')}`
    };
  };

  const activeInvites = invites.filter(invite => 
    new Date(invite.expires_at) > new Date() && invite.status === "pending"
  );

  if (activeInvites.length === 0) return null;

  const handleCancelInvite = (inviteId: string) => {
    if (window.confirm("Are you sure you want to cancel this invitation?")) {
      cancelInvite.mutate(inviteId);
    }
  };

  return (
    <div className="mb-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-2">Pending Invitations</h3>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Sent</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {activeInvites.map((invite) => {
            const status = getInviteStatus(invite);
            return (
              <TableRow key={invite.id}>
                <TableCell>{invite.email}</TableCell>
                <TableCell className="capitalize">{invite.role}</TableCell>
                <TableCell>{format(new Date(invite.created_at), 'PPP')}</TableCell>
                <TableCell>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Badge variant={status.variant} className="flex items-center gap-1">
                          {status.icon && status.icon}
                          {status.label}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent>{status.tooltip}</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableCell>
                <TableCell>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive/90"
                          onClick={() => handleCancelInvite(invite.id)}
                          disabled={cancelInvite.isPending}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Cancel invitation</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
