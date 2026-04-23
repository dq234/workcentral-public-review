
import React, { useState } from 'react';
import { Check, ChevronsUpDown, Plus } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useWorkspace } from '@/hooks/useWorkspace';
import { cn } from '@/lib/utils';
import CreateWorkspaceForm from './CreateWorkspaceForm';

const WorkspaceSelector: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const { workspaces, activeWorkspace, switchWorkspace, isLoading } = useWorkspace();

  const handleWorkspaceSelect = async (workspaceId: string) => {
    if (workspaceId !== activeWorkspace?.id) {
      await switchWorkspace.mutateAsync(workspaceId);
    }
    setOpen(false);
  };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-[280px] justify-between"
            disabled={isLoading}
          >
            {activeWorkspace?.name || "Select workspace..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[280px] p-0">
          <Command>
            <CommandInput placeholder="Search workspaces..." />
            <CommandEmpty>No workspace found.</CommandEmpty>
            <CommandGroup>
              {workspaces?.map((workspace) => (
                <CommandItem
                  key={workspace.id}
                  value={workspace.name}
                  onSelect={() => handleWorkspaceSelect(workspace.id)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      activeWorkspace?.id === workspace.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {workspace.name}
                </CommandItem>
              ))}
              <CommandItem
                onSelect={() => {
                  setOpen(false);
                  setShowCreateDialog(true);
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create new workspace
              </CommandItem>
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Workspace</DialogTitle>
            <DialogDescription>
              Set up a new workspace for your team or project.
            </DialogDescription>
          </DialogHeader>
          <CreateWorkspaceForm onSuccess={() => setShowCreateDialog(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default WorkspaceSelector;
