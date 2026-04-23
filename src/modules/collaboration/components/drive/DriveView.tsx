import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Folder, File, Upload, Plus, ChevronRight, Home, Loader2, Trash2, Download, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useCollabDrive } from '../../hooks/useCollabDrive';
import { LinkObjectDrawer } from '../links/LinkObjectDrawer';
import { cn } from '@/lib/utils';
import type { DriveFolder, DriveItem } from '../../types';

interface DriveViewProps {
  workspaceId: string | undefined;
}

export function DriveView({ workspaceId }: DriveViewProps) {
  const [newFolderName, setNewFolderName] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [linkDrawerOpen, setLinkDrawerOpen] = useState(false);
  const [selectedItemForLink, setSelectedItemForLink] = useState<string | null>(null);

  const {
    folders, items, foldersLoading, itemsLoading, currentFolderId, breadcrumbs,
    createFolder, uploadFile, deleteItem, deleteFolder, getDownloadUrl, navigateToFolder,
  } = useCollabDrive(workspaceId);

  const onDrop = useCallback((files: File[]) => {
    files.forEach(file => uploadFile.mutate(file));
  }, [uploadFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, noClick: true });

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    createFolder.mutate(newFolderName.trim());
    setNewFolderName('');
    setIsCreateOpen(false);
  };

  const handleDownload = async (item: DriveItem) => {
    const url = await getDownloadUrl(item);
    if (url) window.open(url, '_blank');
  };

  const loading = foldersLoading || itemsLoading;

  return (
    <div className="h-full flex flex-col bg-background" {...getRootProps()}>
      <input {...getInputProps()} />
      
      {/* Header */}
      <div className="border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Button variant="ghost" size="sm" onClick={() => navigateToFolder(null)} className="min-h-9">
            <Home className="h-4 w-4" />
          </Button>
          {breadcrumbs.map((folder, i) => (
            <div key={folder.id} className="flex items-center gap-1">
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <Button variant="ghost" size="sm" onClick={() => navigateToFolder(folder.id)} className="min-h-9">
                {folder.name}
              </Button>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="min-h-9">
                <Plus className="h-4 w-4 mr-1" /> Folder
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New Folder</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <Input value={newFolderName} onChange={e => setNewFolderName(e.target.value)} placeholder="Folder name" onKeyDown={e => e.key === 'Enter' && handleCreateFolder()} />
                <Button onClick={handleCreateFolder} className="w-full">Create</Button>
              </div>
            </DialogContent>
          </Dialog>
          <Button size="sm" className="min-h-9" onClick={() => document.querySelector<HTMLInputElement>('input[type=file]')?.click()}>
            <Upload className="h-4 w-4 mr-1" /> Upload
          </Button>
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        {isDragActive && (
          <div className="absolute inset-0 bg-primary/10 border-2 border-dashed border-primary z-10 flex items-center justify-center">
            <p className="text-primary font-medium">Drop files here</p>
          </div>
        )}
        
        {loading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : folders.length === 0 && items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Folder className="h-12 w-12 text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground">This folder is empty</p>
            <p className="text-sm text-muted-foreground/70">Drag files here or create a folder</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-4">
            {folders.map(folder => (
              <div key={folder.id} className="group relative p-3 rounded-lg border hover:bg-muted/50 cursor-pointer" onDoubleClick={() => navigateToFolder(folder.id)}>
                <Folder className="h-10 w-10 text-primary mx-auto mb-2" />
                <p className="text-sm text-center truncate">{folder.name}</p>
                <Button variant="ghost" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={e => { e.stopPropagation(); deleteFolder.mutate(folder.id); }}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
            {items.map(item => (
              <div key={item.id} className="group relative p-3 rounded-lg border hover:bg-muted/50">
                <File className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-center truncate">{item.title}</p>
                <div className="absolute top-1 right-1 flex gap-0.5 opacity-0 group-hover:opacity-100">
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setSelectedItemForLink(item.id); setLinkDrawerOpen(true); }}><Link2 className="h-3 w-3" /></Button>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDownload(item)}><Download className="h-3 w-3" /></Button>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => deleteItem.mutate(item.id)}><Trash2 className="h-3 w-3" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Link Object Drawer */}
      <LinkObjectDrawer
        open={linkDrawerOpen}
        onOpenChange={setLinkDrawerOpen}
        workspaceId={workspaceId!}
        sourceType="file"
        sourceId={selectedItemForLink || ''}
      />
    </div>
  );
}
