
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWorkspace } from "@/hooks/useWorkspace";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Check, Settings } from "lucide-react";

export const WorkspacesList = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [newWorkspaceDescription, setNewWorkspaceDescription] = useState("");
  
  const { 
    workspaces, 
    activeWorkspace, 
    isLoading, 
    createWorkspace, 
    switchWorkspace 
  } = useWorkspace();

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    createWorkspace.mutate(
      { 
        name: newWorkspaceName,
        description: newWorkspaceDescription,
      },
      {
        onSuccess: () => {
          setIsOpen(false);
          setNewWorkspaceName("");
          setNewWorkspaceDescription("");
        },
      }
    );
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Workspaces</h1>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Workspace
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Workspace</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateWorkspace} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Workspace Name</Label>
                <Input
                  id="name"
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  placeholder="Enter workspace name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newWorkspaceDescription}
                  onChange={(e) => setNewWorkspaceDescription(e.target.value)}
                  placeholder="Enter workspace description"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full"
                disabled={createWorkspace.isPending}
              >
                Create Workspace
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {workspaces?.map((workspace) => (
          <Card
            key={workspace.id}
            className={`p-4 ${
              workspace.id === activeWorkspace?.id
                ? "border-2 border-primary"
                : ""
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{workspace.name}</h3>
                {workspace.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {workspace.description}
                  </p>
                )}
                <p className="text-sm text-muted-foreground mt-2">
                  Created: {new Date(workspace.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                {workspace.id === activeWorkspace?.id ? (
                  <>
                    <div className="text-primary">
                      <Check className="h-5 w-5" />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/workspaces/${workspace.id}/settings`)}
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => switchWorkspace.mutate(workspace.id)}
                    disabled={switchWorkspace.isPending}
                  >
                    Switch
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
