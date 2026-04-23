/**
 * Kiosk-Safe Company Selector
 * 
 * SECURITY: Uses kiosk_get_companies_masked RPC which returns ONLY:
 * - workspace_id (UUID)
 * - company_name (string)
 * 
 * NO owner info, settings, or internal data is exposed.
 */
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';

interface MaskedCompany {
  workspace_id: string;
  company_name: string;
}

interface KioskCompanySelectorProps {
  locationId?: string | null;
  selectedCompanyId: string | null;
  onCompanyChange: (workspaceId: string) => void;
  disabled?: boolean;
}

export const KioskCompanySelector: React.FC<KioskCompanySelectorProps> = ({
  locationId,
  selectedCompanyId,
  onCompanyChange,
  disabled = false
}) => {
  // Use the MASKED kiosk-safe RPC
  const { data: companies, isLoading } = useQuery({
    queryKey: ['kiosk-companies-masked', locationId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('kiosk_get_companies_masked', {
        p_location_id: locationId || null
      });

      if (error) {
        console.error('Error fetching masked companies:', error);
        return [];
      }

      return (data || []) as MaskedCompany[];
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground">
        Which company are you visiting?
      </label>
      <Select 
        value={selectedCompanyId || ""} 
        onValueChange={onCompanyChange}
        disabled={disabled}
      >
        <SelectTrigger className="w-full h-12 text-base">
          <SelectValue placeholder="Select a company" />
        </SelectTrigger>
        <SelectContent>
          {companies?.map((company) => (
            <SelectItem key={company.workspace_id} value={company.workspace_id} className="py-3">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-base">{company.company_name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default KioskCompanySelector;
