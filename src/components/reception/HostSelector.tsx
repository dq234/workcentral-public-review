
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { User, Mail, Building2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { CompanyHost } from './types';
import { HostSelectionSkeleton } from '@/components/kiosk/SkeletonLoaders';

interface HostSelectorProps {
  selectedCompanyId: string | null;
  selectedHostId: string | null;
  onHostChange: (hostId: string) => void;
  onHostNameChange: (hostName: string) => void;
  showDetails?: boolean;
}

export const HostSelector: React.FC<HostSelectorProps> = ({
  selectedCompanyId,
  selectedHostId,
  onHostChange,
  onHostNameChange,
  showDetails = true
}) => {
  // Use the database function to get hosts properly
  const { data: hosts, isLoading } = useQuery({
    queryKey: ['workspace-hosts', selectedCompanyId],
    queryFn: async () => {
      if (!selectedCompanyId) return [];
      
      const { data, error } = await supabase.rpc('get_workspace_hosts', {
        p_workspace_id: selectedCompanyId
      });

      if (error) {
        console.error('Error fetching hosts:', error);
        return [];
      }

      return (data || []) as CompanyHost[];
    },
    enabled: !!selectedCompanyId
  });

  const selectedHost = hosts?.find(h => h.id === selectedHostId);

  const handleHostSelection = (hostId: string) => {
    onHostChange(hostId);
    
    if (hostId === 'custom') {
      onHostNameChange('');
    } else {
      const host = hosts?.find(h => h.id === hostId);
      if (host) {
        onHostNameChange(`${host.first_name} ${host.last_name}`);
      }
    }
  };

  if (!selectedCompanyId) {
    return (
      <div className="opacity-50">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Host (Optional)
        </label>
        <Select disabled>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Please select a company first" />
          </SelectTrigger>
        </Select>
      </div>
    );
  }

  if (isLoading) {
    return <HostSelectionSkeleton />;
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Host (Optional)
        </label>
        <Select value={selectedHostId || ""} onValueChange={handleHostSelection}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Choose who you're here to see" />
          </SelectTrigger>
          <SelectContent>
            {hosts?.map((host) => (
              <SelectItem key={host.id} value={host.id}>
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span>{host.first_name} {host.last_name}</span>
                  {host.role && (
                    <span className="text-xs text-gray-500">({host.role})</span>
                  )}
                </div>
              </SelectItem>
            ))}
            <SelectItem value="custom">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4" />
                <span>Other (specify manually)</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {showDetails && selectedHost && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-blue-900 mb-3 flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>{selectedHost.first_name} {selectedHost.last_name}</span>
            </h3>
            <div className="space-y-2 text-sm text-blue-800">
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <span>{selectedHost.email}</span>
              </div>
              
              {selectedHost.role && (
                <div className="flex items-center space-x-2">
                  <Building2 className="h-4 w-4 flex-shrink-0" />
                  <span>Role: {selectedHost.role}</span>
                </div>
              )}

              <div className="mt-3">
                <div className="text-xs font-medium text-blue-700 mb-2">Notification Status:</div>
                <span className="inline-block bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">
                  Will be notified upon check-in
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
