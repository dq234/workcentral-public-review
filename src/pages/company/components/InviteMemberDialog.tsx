
import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, Plus } from "lucide-react";

type InviteMemberDialogProps = {
  companyId: string;
  userId: string;
};

export const InviteMemberDialog = ({ companyId, userId }: InviteMemberDialogProps) => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");

  // Fetch company name for the email
  const { data: company } = useQuery({
    queryKey: ["company", companyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("companies")
        .select("name")
        .eq("id", companyId)
        .single();

      if (error) throw error;
      return data;
    },
  });

  const createInvite = useMutation({
    mutationFn: async ({ email, role }: { email: string; role: string }) => {
      // Check if user already exists
      const { data: existingUser } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email)
        .eq("company_id", companyId)
        .single();

      if (existingUser) {
        throw new Error("User is already a member of this company");
      }

      // Create invite with expiration date (7 days from now)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      const { data: invite, error: inviteError } = await supabase
        .from("invites")
        .insert({
          company_id: companyId,
          email,
          role,
          invited_by: userId,
          expires_at: expiresAt.toISOString(),
          status: "pending",
        })
        .select()
        .single();

      if (inviteError) throw inviteError;

      // Send invite email
      const { error: emailError } = await supabase.functions.invoke("send-invite-email", {
        body: {
          email,
          inviteToken: invite.id,
          companyName: company?.name,
        },
      });

      if (emailError) throw emailError;

      return invite;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-invites"] });
      setIsOpen(false);
      setInviteEmail("");
      setInviteRole("member");
      toast.success("Invitation sent successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to send invitation");
      console.error("Error sending invite:", error);
    },
  });

  const handleInvite = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inviteEmail) {
      toast.error("Please enter an email address");
      return;
    }
    createInvite.mutate({ email: inviteEmail, role: inviteRole });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Invite Member
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite Team Member</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleInvite} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              placeholder="Enter email address"
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select value={inviteRole} onValueChange={setInviteRole}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="member">Member</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button 
            type="submit" 
            className="w-full"
            disabled={createInvite.isPending}
          >
            {createInvite.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Send Invitation
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
