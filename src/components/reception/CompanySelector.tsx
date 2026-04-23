
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Users, Phone, Mail } from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';

interface CompanySelectorProps {
  selectedCompanyId: string | null;
  onCompanyChange: (companyId: string) => void;
  showDetails?: boolean;
}

export const CompanySelector: React.FC<CompanySelectorProps> = ({
  selectedCompanyId,
  onCompanyChange,
  showDetails = true
}) => {
  const { workspaces, isLoading } = useWorkspace();
  const selectedCompany = workspaces?.find(w => w.id === selectedCompanyId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Company/Client
        </label>
        <Select value={selectedCompanyId || ""} onValueChange={onCompanyChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Choose the company you're visiting" />
          </SelectTrigger>
          <SelectContent>
            {workspaces?.map((workspace) => (
              <SelectItem key={workspace.id} value={workspace.id}>
                <div className="flex items-center space-x-2">
                  <Building2 className="h-4 w-4" />
                  <span>{workspace.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showDetails && selectedCompany && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-green-900 mb-3 flex items-center space-x-2">
              <Building2 className="h-5 w-5" />
              <span>{selectedCompany.name}</span>
            </h3>
            <div className="space-y-2 text-sm text-green-800">
              {selectedCompany.description && (
                <p>{selectedCompany.description}</p>
              )}
              
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 flex-shrink-0" />
                <span>Client since {new Date(selectedCompany.created_at).getFullYear()}</span>
              </div>

              <div className="mt-3">
                <div className="text-xs font-medium text-green-700 mb-2">Services:</div>
                <div className="flex flex-wrap gap-1">
                  <span className="inline-block bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                    Workspace Solutions
                  </span>
                  <span className="inline-block bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                    Meeting Rooms
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
