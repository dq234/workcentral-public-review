
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BulkMemberOperations } from "@/components/workspaces/BulkMemberOperations";
import type { WorkspaceMembersProps } from "./types";

export const MembersSettings = ({ 
  members, 
  invites, 
  workspaceId, 
  onInvite, 
  onUpdateRole, 
  onRemove 
}: WorkspaceMembersProps) => {
  const [newMemberEmail, setNewMemberEmail] = useState("");

  const handleInviteMember = (e: React.FormEvent) => {
    e.preventDefault();
    onInvite(newMemberEmail);
    setNewMemberEmail("");
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Team Members</CardTitle>
            <CardDescription>Manage your workspace team members and their roles</CardDescription>
          </div>
          {members && members.length > 1 && (
            <BulkMemberOperations members={members} />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleInviteMember} className="flex gap-2 mb-6">
          <Input
            type="email"
            placeholder="Enter email address"
            value={newMemberEmail}
            onChange={(e) => setNewMemberEmail(e.target.value)}
            className="flex-1"
          />
          <Button type="submit">Invite Member</Button>
        </form>

        <div className="space-y-6">
          {members?.map((member) => (
            <div key={member.id} className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="font-medium">
                    {member.profile?.first_name} {member.profile?.last_name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {member.profile?.email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Select
                  defaultValue={member.role}
                  onValueChange={(value) => onUpdateRole(member.id, value)}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="member">Member</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:text-red-700"
                  onClick={() => onRemove(member.id)}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}

          {invites?.map((invite) => (
            <div key={invite.id} className="flex items-center justify-between opacity-50">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="font-medium">{invite.email}</p>
                  <p className="text-sm text-muted-foreground">Invitation Pending</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
