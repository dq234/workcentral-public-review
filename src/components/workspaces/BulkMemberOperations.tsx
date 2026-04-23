import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Users, Trash, UserCheck } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { toast } from "sonner";
import type { WorkspaceMember } from "@/pages/workspaces/types";

interface BulkMemberOperationsProps {
  members: WorkspaceMember[];
}

export const BulkMemberOperations = ({ members }: BulkMemberOperationsProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<string>("");
  const [newRole, setNewRole] = useState<string>("");
  const { updateMemberRole, removeMember } = useWorkspace();

  const handleMemberToggle = (memberId: string) => {
    setSelectedMembers(prev => 
      prev.includes(memberId) 
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleSelectAll = () => {
    if (selectedMembers.length === members.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(members.map(m => m.id));
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedMembers.length === 0) {
      toast.error("Please select members and an action");
      return;
    }

    if (bulkAction === "change_role" && !newRole) {
      toast.error("Please select a new role");
      return;
    }

    try {
      const promises = selectedMembers.map(memberId => {
        if (bulkAction === "remove") {
          return removeMember.mutateAsync(memberId);
        } else if (bulkAction === "change_role") {
          return updateMemberRole.mutateAsync({ memberId, role: newRole });
        }
      });

      await Promise.all(promises.filter(Boolean));
      
      const actionText = bulkAction === "remove" ? "removed" : `role changed to ${newRole}`;
      toast.success(`${selectedMembers.length} members ${actionText} successfully`);
      
      setSelectedMembers([]);
      setBulkAction("");
      setNewRole("");
      setIsOpen(false);
    } catch (error) {
      console.error("Bulk operation failed:", error);
      toast.error("Bulk operation failed");
    }
  };

  const selectedMembersData = members.filter(m => selectedMembers.includes(m.id));

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="ml-auto">
          <Users className="h-4 w-4 mr-2" />
          Bulk Actions
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Bulk Member Operations</DialogTitle>
          <DialogDescription>
            Select members and choose an action to perform on all selected members
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={selectedMembers.length === members.length}
                onCheckedChange={handleSelectAll}
              />
              <span className="text-sm font-medium">
                Select All ({selectedMembers.length}/{members.length})
              </span>
            </div>
            {selectedMembers.length > 0 && (
              <Badge variant="secondary">
                {selectedMembers.length} selected
              </Badge>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto border rounded-lg">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-3 p-3 border-b last:border-b-0"
              >
                <Checkbox
                  checked={selectedMembers.includes(member.id)}
                  onCheckedChange={() => handleMemberToggle(member.id)}
                />
                <div className="flex-1">
                  <p className="font-medium">
                    {member.profile?.first_name} {member.profile?.last_name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {member.profile?.email}
                  </p>
                </div>
                <Badge variant="outline" className="capitalize">
                  {member.role}
                </Badge>
              </div>
            ))}
          </div>

          {selectedMembers.length > 0 && (
            <div className="space-y-4 p-4 bg-muted rounded-lg">
              <h4 className="font-medium">Selected Members:</h4>
              <div className="flex flex-wrap gap-2">
                {selectedMembersData.map((member) => (
                  <Badge key={member.id} variant="secondary">
                    {member.profile?.first_name} {member.profile?.last_name}
                  </Badge>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Action</label>
                  <Select value={bulkAction} onValueChange={setBulkAction}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select action" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="change_role">
                        <div className="flex items-center gap-2">
                          <UserCheck className="h-4 w-4" />
                          Change Role
                        </div>
                      </SelectItem>
                      <SelectItem value="remove">
                        <div className="flex items-center gap-2">
                          <Trash className="h-4 w-4" />
                          Remove Members
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {bulkAction === "change_role" && (
                  <div>
                    <label className="text-sm font-medium">New Role</label>
                    <Select value={newRole} onValueChange={setNewRole}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="member">Member</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleBulkAction}
                  disabled={!bulkAction || (bulkAction === "change_role" && !newRole)}
                  variant={bulkAction === "remove" ? "destructive" : "default"}
                >
                  {bulkAction === "remove" ? "Remove Selected" : "Update Selected"}
                </Button>
                <Button variant="outline" onClick={() => setSelectedMembers([])}>
                  Clear Selection
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};