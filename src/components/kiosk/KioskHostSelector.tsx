/**
 * Kiosk-Safe Host Selector
 * 
 * SECURITY: Uses kiosk_get_hosts_masked RPC which returns ONLY:
 * - id (UUID)
 * - display_name (First name + last initial, e.g., "John S.")
 * 
 * NO email, phone, or role data is exposed to the public kiosk.
 */
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, UserPlus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';

interface MaskedHost {
  id: string;
  display_name: string;
}

interface KioskHostSelectorProps {
  workspaceId: string | null;
  selectedHostId: string | null;
  onHostChange: (hostId: string) => void;
  onHostNameChange: (hostName: string) => void;
  disabled?: boolean;
}

export const KioskHostSelector: React.FC<KioskHostSelectorProps> = ({
  workspaceId,
  selectedHostId,
  onHostChange,
  onHostNameChange,
  disabled = false
}) => {
  // Use the MASKED kiosk-safe RPC
  const { data: hosts, isLoading } = useQuery({
    queryKey: ['kiosk-hosts-masked', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      
      const { data, error } = await supabase.rpc('kiosk_get_hosts_masked', {
        p_workspace_id: workspaceId
      });

      if (error) {
        console.error('Error fetching masked hosts:', error);
        return [];
      }

      return (data || []) as MaskedHost[];
    },
    enabled: !!workspaceId
  });

  const handleHostSelection = (hostId: string) => {
    onHostChange(hostId);
    
    if (hostId === 'custom') {
      onHostNameChange('');
    } else {
      const host = hosts?.find(h => h.id === hostId);
      if (host) {
        onHostNameChange(host.display_name);
      }
    }
  };

  if (!workspaceId) {
    return (
      <div className="opacity-50">
        <label className="block text-sm font-medium text-muted-foreground mb-2">
          Who are you here to see?
        </label>
        <Select disabled>
          <SelectTrigger className="w-full h-12 text-base">
            <SelectValue placeholder="Please select a company first" />
          </SelectTrigger>
        </Select>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground">
        Who are you here to see? <span className="text-muted-foreground">(Optional)</span>
      </label>
      <Select 
        value={selectedHostId || ""} 
        onValueChange={handleHostSelection}
        disabled={disabled}
      >
        <SelectTrigger className="w-full h-12 text-base">
          <SelectValue placeholder="Choose who you're visiting" />
        </SelectTrigger>
        <SelectContent>
          {hosts?.map((host) => (
            <SelectItem key={host.id} value={host.id} className="py-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-base">{host.display_name}</span>
              </div>
            </SelectItem>
          ))}
          <SelectItem value="custom" className="py-3">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-muted-foreground" />
              <span className="text-base">Someone else (I'll specify)</span>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
      
      {/* SECURITY NOTE: No host details card shown - masked data only */}
    </div>
  );
};

export default KioskHostSelector;
