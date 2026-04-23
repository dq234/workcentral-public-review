import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { 
  Mail, Search, Star, Archive, Trash2, Reply, ReplyAll, Forward,
  Paperclip, MoreHorizontal, Inbox, Send, FileEdit, ChevronLeft, ChevronRight
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

interface Email {
  id: string;
  from: { name: string; email: string; avatar?: string };
  to: string[];
  subject: string;
  content: string;
  timestamp: string;
  isRead: boolean;
  isStarred: boolean;
  hasAttachments: boolean;
  attachments?: Array<{ name: string; size: string; type: string }>;
  labels: string[];
  folder: 'inbox' | 'sent' | 'drafts' | 'archive' | 'trash';
}

const EmailInbox: React.FC = () => {
  const { activeWorkspaceId } = useTenantIsolation();
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string>('inbox');
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);

  const { data: emailsData = [] } = useQuery({
    queryKey: ['crm-email-inbox', activeWorkspaceId] as const,
    queryFn: async () => {
      if (!activeWorkspaceId) return [] as Email[];
      const result = await (supabase as any)
        .from('crm_activities')
        .select('id, title, description, created_at, activity_type')
        .eq('workspace_id', activeWorkspaceId)
        .eq('activity_type', 'email')
        .order('created_at', { ascending: false })
        .limit(50);
      if (result.error) throw result.error;
      const data = result.data || [];
      return (data || []).map((a: any): Email => ({
        id: a.id,
        from: { name: 'Contact', email: '' },
        to: [''],
        subject: a.title || 'No Subject',
        content: a.description || '',
        timestamp: a.created_at || new Date().toISOString(),
        isRead: true,
        isStarred: false,
        hasAttachments: false,
        labels: [],
        folder: 'inbox',
      }));
    },
    enabled: !!activeWorkspaceId,
  });

  const emails = emailsData as Email[];
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    if (diffInHours < 24) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (diffInHours < 24 * 7) return date.toLocaleDateString([], { weekday: 'short' });
    return date.toLocaleDateString();
  };

  const filteredEmails = emails.filter(email => {
    const matchesSearch = 
      email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.from.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFolder = selectedFolder === 'all' || email.folder === selectedFolder;
    return matchesSearch && matchesFolder;
  });

  const folders = [
    { id: 'inbox', name: 'Inbox', icon: Inbox, count: emails.filter(e => e.folder === 'inbox').length },
    { id: 'sent', name: 'Sent', icon: Send, count: emails.filter(e => e.folder === 'sent').length },
    { id: 'drafts', name: 'Drafts', icon: FileEdit, count: 0 },
    { id: 'archive', name: 'Archive', icon: Archive, count: 0 },
    { id: 'trash', name: 'Trash', icon: Trash2, count: 0 }
  ];

  if (selectedEmail) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <Button variant="ghost" size="sm" onClick={() => setSelectedEmail(null)}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm"><Reply className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm"><ReplyAll className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm"><Forward className="h-4 w-4" /></Button>
          </div>
        </div>
        <div className="p-6 flex-1 overflow-auto">
          <h2 className="text-xl font-semibold mb-2">{selectedEmail.subject}</h2>
          <div className="flex items-center gap-3 mb-4">
            <Avatar className="h-8 w-8">
              <AvatarFallback>{getInitials(selectedEmail.from.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm">{selectedEmail.from.name}</p>
              <p className="text-xs text-muted-foreground">{selectedEmail.from.email}</p>
            </div>
            <span className="text-xs text-muted-foreground ml-auto">{formatDate(selectedEmail.timestamp)}</span>
          </div>
          <Separator className="mb-4" />
          <div className="whitespace-pre-wrap text-sm">{selectedEmail.content}</div>
        </div>
      </div>
    );
  }

  if (emails.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <Mail className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium">No emails yet</h3>
        <p className="text-sm text-muted-foreground mt-1">Email activities will appear here when logged via CRM.</p>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      <div className="w-48 border-r p-3 space-y-1">
        {folders.map(folder => (
          <button
            key={folder.id}
            onClick={() => setSelectedFolder(folder.id)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
              selectedFolder === folder.id ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/50'
            }`}
          >
            <span className="flex items-center gap-2"><folder.icon className="h-4 w-4" />{folder.name}</span>
            {folder.count > 0 && <Badge variant="secondary" className="text-xs">{folder.count}</Badge>}
          </button>
        ))}
      </div>
      <div className="flex-1">
        <div className="p-3 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search emails..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
          </div>
        </div>
        <div className="divide-y">
          {filteredEmails.map(email => (
            <div key={email.id} onClick={() => setSelectedEmail(email)} className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-accent/50 ${!email.isRead ? 'bg-accent/20 font-medium' : ''}`}>
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">{getInitials(email.from.name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm truncate">{email.from.name}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(email.timestamp)}</span>
                </div>
                <p className="text-sm truncate">{email.subject}</p>
                <p className="text-xs text-muted-foreground truncate">{email.content.substring(0, 80)}</p>
              </div>
              {email.hasAttachments && <Paperclip className="h-3 w-3 text-muted-foreground" />}
              {email.isStarred && <Star className="h-3 w-3 text-amber-400 fill-amber-400" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmailInbox;
