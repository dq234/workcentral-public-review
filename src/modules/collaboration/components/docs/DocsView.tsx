import { useState } from 'react';
import { Plus, FileText, Loader2, Trash2, Link2 } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useCollabDocs } from '../../hooks/useCollabDocs';
import { LinkObjectDrawer } from '../links/LinkObjectDrawer';
import { cn } from '@/lib/utils';

interface DocsViewProps {
  workspaceId: string | undefined;
}

export function DocsView({ workspaceId }: DocsViewProps) {
  const [newTitle, setNewTitle] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [linkDrawerOpen, setLinkDrawerOpen] = useState(false);

  const { docs, docsLoading, selectedDoc, docLoading, selectedDocId, setSelectedDocId, createDoc, updateDoc, deleteDoc, comments, addComment } = useCollabDocs(workspaceId);

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    createDoc.mutate({ title: newTitle.trim() });
    setNewTitle('');
    setIsCreateOpen(false);
  };

  const handleSave = () => {
    if (!selectedDocId) return;
    updateDoc.mutate({ docId: selectedDocId, content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: editContent }] }] } });
  };

  // Sync edit content when doc loads
  const docText = selectedDoc?.content?.content?.[0]?.content?.[0]?.text || '';

  return (
    <div className="h-full flex bg-background">
      {/* Sidebar */}
      <div className="w-64 border-r flex flex-col">
        <div className="p-3 border-b flex items-center justify-between">
          <h3 className="font-semibold text-sm">Documents</h3>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7"><Plus className="h-4 w-4" /></Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New Document</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <Input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Document title" onKeyDown={e => e.key === 'Enter' && handleCreate()} />
                <Button onClick={handleCreate} className="w-full">Create</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        <ScrollArea className="flex-1">
          {docsLoading ? (
            <div className="flex items-center justify-center py-8"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : docs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No documents</p>
          ) : (
            <div className="p-2 space-y-1">
              {docs.map(doc => (
                <button key={doc.id} onClick={() => { setSelectedDocId(doc.id); setEditContent(doc.content?.content?.[0]?.content?.[0]?.text || ''); }} className={cn('w-full text-left p-2 rounded-md text-sm hover:bg-muted min-h-11', selectedDocId === doc.id && 'bg-muted')}>
                  <div className="font-medium truncate">{doc.title}</div>
                  <div className="text-xs text-muted-foreground">{format(new Date(doc.updated_at), 'MMM d')}</div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col">
        {selectedDoc ? (
          <>
            <div className="border-b px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">{selectedDoc.title}</h2>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSave} disabled={updateDoc.isPending}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => setLinkDrawerOpen(true)}><Link2 className="h-4 w-4" /></Button>
                <Button size="sm" variant="ghost" onClick={() => deleteDoc.mutate(selectedDoc.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
            <Textarea className="flex-1 m-4 resize-none" value={editContent} onChange={e => setEditContent(e.target.value)} placeholder="Start writing..." />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">Select or create a document</p>
            </div>
          </div>
        )}
      </div>

      {/* Link Object Drawer */}
      <LinkObjectDrawer
        open={linkDrawerOpen}
        onOpenChange={setLinkDrawerOpen}
        workspaceId={workspaceId!}
        sourceType="doc"
        sourceId={selectedDocId || ''}
      />
    </div>
  );
}
