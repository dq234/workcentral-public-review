import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { OfficeService } from "@/services/officeService";

export const useOfficeDocuments = (workspaceId: string, folderId?: string) => {
  return useQuery({
    queryKey: ['office-documents', workspaceId, folderId],
    queryFn: () => OfficeService.getDocuments(workspaceId, folderId),
    enabled: !!workspaceId,
  });
};

export const useOfficeFolders = (workspaceId: string) => {
  return useQuery({
    queryKey: ['office-folders', workspaceId],
    queryFn: () => OfficeService.getFolders(workspaceId),
    enabled: !!workspaceId,
  });
};

export const useRecentDocuments = (workspaceId: string, limit = 10) => {
  return useQuery({
    queryKey: ['office-recent-documents', workspaceId, limit],
    queryFn: () => OfficeService.getRecentDocuments(workspaceId, limit),
    enabled: !!workspaceId,
  });
};

export const useOfficeTemplates = (workspaceId: string, category?: string) => {
  return useQuery({
    queryKey: ['office-templates', workspaceId, category],
    queryFn: () => OfficeService.getTemplates(workspaceId, category),
    enabled: !!workspaceId,
  });
};