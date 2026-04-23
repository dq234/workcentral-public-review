import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { DriveFolder, DriveItem } from '../types';

export function useCollabDrive(workspaceId: string | undefined) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);

  // Fetch folders
  const { data: folders = [], isLoading: foldersLoading } = useQuery({
    queryKey: ['collab-drive-folders', workspaceId, currentFolderId],
    queryFn: async () => {
      if (!workspaceId) return [];
      let query = supabase
        .from('collaboration_drive_folders')
        .select('*')
        .eq('workspace_id', workspaceId);
      
      if (currentFolderId) {
        query = query.eq('parent_id', currentFolderId);
      } else {
        query = query.is('parent_id', null);
      }

      const { data, error } = await query.order('name');
      if (error) throw error;
      return data as DriveFolder[];
    },
    enabled: !!workspaceId,
  });

  // Fetch items in current folder
  const { data: items = [], isLoading: itemsLoading } = useQuery({
    queryKey: ['collab-drive-items', workspaceId, currentFolderId],
    queryFn: async () => {
      if (!workspaceId) return [];
      let query = supabase
        .from('collaboration_drive_items')
        .select('*')
        .eq('workspace_id', workspaceId);

      if (currentFolderId) {
        query = query.eq('folder_id', currentFolderId);
      } else {
        query = query.is('folder_id', null);
      }

      const { data, error } = await query.order('title');
      if (error) throw error;
      return data as DriveItem[];
    },
    enabled: !!workspaceId,
  });

  // Breadcrumb path
  const { data: breadcrumbs = [] } = useQuery({
    queryKey: ['collab-drive-breadcrumbs', currentFolderId],
    queryFn: async () => {
      if (!currentFolderId) return [];
      
      const path: DriveFolder[] = [];
      let folderId: string | null = currentFolderId;
      
      while (folderId) {
        const { data, error } = await supabase
          .from('collaboration_drive_folders')
          .select('*')
          .eq('id', folderId)
          .single();
        
        if (error || !data) break;
        path.unshift(data);
        folderId = data.parent_id;
      }
      
      return path;
    },
    enabled: !!currentFolderId,
  });

  // Create folder mutation
  const createFolder = useMutation({
    mutationFn: async (name: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !workspaceId) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('collaboration_drive_folders')
        .insert({
          workspace_id: workspaceId,
          parent_id: currentFolderId,
          name,
          created_by: user.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collab-drive-folders', workspaceId] });
      toast({ title: 'Folder created' });
    },
    onError: (error) => {
      toast({
        title: 'Failed to create folder',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Upload file mutation
  const uploadFile = useMutation({
    mutationFn: async (file: File) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !workspaceId) throw new Error('Not authenticated');

      const filePath = `${workspaceId}/${currentFolderId || 'root'}/${Date.now()}_${file.name}`;
      
      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('collab_drive')
        .upload(filePath, file);
      if (uploadError) throw uploadError;

      // Create drive item record
      const { data, error } = await supabase
        .from('collaboration_drive_items')
        .insert({
          workspace_id: workspaceId,
          folder_id: currentFolderId,
          type: 'file',
          title: file.name,
          storage_bucket: 'collab_drive',
          storage_path: filePath,
          file_name: file.name,
          file_size: file.size,
          mime_type: file.type,
          created_by: user.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collab-drive-items', workspaceId] });
      toast({ title: 'File uploaded' });
    },
    onError: (error) => {
      toast({
        title: 'Failed to upload file',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Delete item mutation
  const deleteItem = useMutation({
    mutationFn: async (itemId: string) => {
      const item = items.find(i => i.id === itemId);
      if (item?.storage_path) {
        await supabase.storage.from('collab_drive').remove([item.storage_path]);
      }
      const { error } = await supabase
        .from('collaboration_drive_items')
        .delete()
        .eq('id', itemId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collab-drive-items', workspaceId] });
      toast({ title: 'Item deleted' });
    },
    onError: (error) => {
      toast({
        title: 'Failed to delete item',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Delete folder mutation
  const deleteFolder = useMutation({
    mutationFn: async (folderId: string) => {
      const { error } = await supabase
        .from('collaboration_drive_folders')
        .delete()
        .eq('id', folderId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collab-drive-folders', workspaceId] });
      toast({ title: 'Folder deleted' });
    },
    onError: (error) => {
      toast({
        title: 'Failed to delete folder',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Get signed URL for download
  const getDownloadUrl = useCallback(async (item: DriveItem) => {
    if (!item.storage_path) return null;
    const { data, error } = await supabase.storage
      .from(item.storage_bucket || 'collab_drive')
      .createSignedUrl(item.storage_path, 3600);
    if (error) throw error;
    return data.signedUrl;
  }, []);

  const navigateToFolder = useCallback((folderId: string | null) => {
    setCurrentFolderId(folderId);
  }, []);

  return {
    folders,
    items,
    foldersLoading,
    itemsLoading,
    currentFolderId,
    breadcrumbs,
    createFolder,
    uploadFile,
    deleteItem,
    deleteFolder,
    getDownloadUrl,
    navigateToFolder,
  };
}
