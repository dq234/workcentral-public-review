import React, { useState } from 'react';
import { Check, ChevronsUpDown, User, Search } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useWorkspace } from '@/hooks/useWorkspace';

interface WorkspaceMember {
  id: string;
  user_id: string;
  role: string;
  profile: {
    id: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    avatar_url?: string;
  } | null;
}

interface UserAssignmentSelectProps {
  value?: string;
  onValueChange: (value: string | undefined) => void;
  placeholder?: string;
  className?: string;
}

const UserAssignmentSelect: React.FC<UserAssignmentSelectProps> = ({
  value,
  onValueChange,
  placeholder = "Select team member...",
  className
}) => {
  const [open, setOpen] = useState(false);
  const { workspaceMembers } = useWorkspace();

  const members = (workspaceMembers || []) as WorkspaceMember[];
  
  const selectedMember = members.find(member => member.user_id === value);

  const getDisplayName = (member: WorkspaceMember) => {
    if (!member.profile) return member.user_id;
    const { first_name, last_name, email } = member.profile;
    if (first_name && last_name) return `${first_name} ${last_name}`;
    if (first_name) return first_name;
    if (email) return email;
    return member.user_id;
  };

  const getInitials = (member: WorkspaceMember) => {
    if (!member.profile) return 'U';
    const { first_name, last_name, email } = member.profile;
    if (first_name && last_name) return `${first_name[0]}${last_name[0]}`;
    if (first_name) return first_name.substring(0, 2);
    if (email) return email.substring(0, 2).toUpperCase();
    return 'U';
  };

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'owner':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'admin':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'manager':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'member':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between", className)}
        >
          {selectedMember ? (
            <div className="flex items-center gap-2 min-w-0">
              <Avatar className="h-6 w-6">
                <AvatarImage 
                  src={selectedMember.profile?.avatar_url} 
                  alt={getDisplayName(selectedMember)} 
                />
                <AvatarFallback className="text-xs">
                  {getInitials(selectedMember)}
                </AvatarFallback>
              </Avatar>
              <span className="truncate">{getDisplayName(selectedMember)}</span>
              <Badge 
                variant="outline" 
                className={cn("text-xs px-1.5 py-0.5", getRoleColor(selectedMember.role))}
              >
                {selectedMember.role}
              </Badge>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="h-4 w-4" />
              <span>{placeholder}</span>
            </div>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0">
        <Command>
          <CommandInput 
            placeholder="Search team members..." 
            className="h-9"
          />
          <CommandList>
            <CommandEmpty>
              <div className="flex flex-col items-center gap-2 py-6">
                <Search className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No team members found</p>
              </div>
            </CommandEmpty>
            <CommandGroup>
              {/* Clear selection option */}
              <CommandItem
                onSelect={() => {
                  onValueChange(undefined);
                  setOpen(false);
                }}
                className="cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full border-2 border-dashed border-muted-foreground/50 flex items-center justify-center">
                    <User className="h-3 w-3 text-muted-foreground" />
                  </div>
                  <span className="text-muted-foreground">Unassigned</span>
                </div>
                <Check
                  className={cn(
                    "ml-auto h-4 w-4",
                    !value ? "opacity-100" : "opacity-0"
                  )}
                />
              </CommandItem>
              
              {members.map((member) => (
                <CommandItem
                  key={member.user_id}
                  value={`${getDisplayName(member)} ${member.profile?.email || ''} ${member.role}`}
                  onSelect={() => {
                    onValueChange(member.user_id === value ? undefined : member.user_id);
                    setOpen(false);
                  }}
                  className="cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <Avatar className="h-6 w-6">
                      <AvatarImage 
                        src={member.profile?.avatar_url} 
                        alt={getDisplayName(member)} 
                      />
                      <AvatarFallback className="text-xs">
                        {getInitials(member)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">
                        {getDisplayName(member)}
                      </div>
                      {member.profile?.email && (
                        <div className="text-xs text-muted-foreground truncate">
                          {member.profile.email}
                        </div>
                      )}
                    </div>
                    <Badge 
                      variant="outline" 
                      className={cn("text-xs px-1.5 py-0.5", getRoleColor(member.role))}
                    >
                      {member.role}
                    </Badge>
                  </div>
                  <Check
                    className={cn(
                      "ml-2 h-4 w-4",
                      value === member.user_id ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default UserAssignmentSelect;