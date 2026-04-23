import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Plus, Search, Filter, FileText, Edit, Copy, Trash2, Eye, MoreHorizontal, Zap, Mail, Star, Clock, Inbox
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface DBTemplate {
  id: string;
  template_name: string;
  template_content: string;
  template_category: string;
  template_variables: any;
  usage_count: number | null;
  effectiveness_score: number | null;
  ai_generated: boolean | null;
  created_at: string | null;
  updated_at: string | null;
  user_id: string | null;
}

const EmailTemplates: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<DBTemplate | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({ name: '', subject: '', content: '', category: 'email' });

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['ai-templates-email'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ai_templates')
        .select('*')
        .order('usage_count', { ascending: false });
      if (error) throw error;
      return (data || []) as DBTemplate[];
    },
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: async (t: typeof newTemplate) => {
      const { data, error } = await supabase
        .from('ai_templates')
        .insert({
          template_name: t.name,
          template_content: `Subject: ${t.subject}\n\n${t.content}`,
          template_category: t.category,
          user_id: user?.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-templates-email'] });
      toast.success('Template created');
      setIsCreateOpen(false);
      setNewTemplate({ name: '', subject: '', content: '', category: 'email' });
    },
    onError: () => toast.error('Failed to create template'),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('ai_templates').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-templates-email'] });
      toast.success('Template deleted');
    },
  });

  const filteredTemplates = useMemo(() => {
    let filtered = templates;
    if (searchQuery) {
      filtered = filtered.filter(t =>
        t.template_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.template_content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(t => t.template_category === categoryFilter);
    }
    return filtered;
  }, [templates, searchQuery, categoryFilter]);

  const categories = useMemo(() => {
    const cats = new Set(templates.map(t => t.template_category));
    return Array.from(cats);
  }, [templates]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-4 justify-between">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search templates..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-56"><Filter className="h-4 w-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}><Plus className="h-4 w-4 mr-2" />New Template</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Templates</div><div className="text-2xl font-bold">{templates.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Usage</div><div className="text-2xl font-bold">{templates.reduce((s, t) => s + (t.usage_count || 0), 0)}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Categories</div><div className="text-2xl font-bold">{categories.length}</div></CardContent></Card>
      </div>

      {filteredTemplates.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Inbox className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No templates found</h3>
            <p className="text-muted-foreground mb-4">Create your first email template to get started</p>
            <Button onClick={() => setIsCreateOpen(true)}><Plus className="h-4 w-4 mr-2" />Create Template</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map(template => (
            <Card key={template.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedTemplate(template)}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base line-clamp-1">{template.template_name}</CardTitle>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" onClick={e => e.stopPropagation()}><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(template.template_content); toast.success('Copied!'); }}>
                        <Copy className="h-4 w-4 mr-2" />Copy
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); deleteMutation.mutate(template.id); }}>
                        <Trash2 className="h-4 w-4 mr-2" />Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{template.template_content}</p>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">{template.template_category}</Badge>
                  {template.usage_count ? <span className="text-xs text-muted-foreground">{template.usage_count} uses</span> : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
        <DialogContent className="max-w-2xl">
          {selectedTemplate && (
            <>
              <DialogHeader><DialogTitle>{selectedTemplate.template_name}</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <Badge variant="outline">{selectedTemplate.template_category}</Badge>
                <pre className="whitespace-pre-wrap text-sm bg-muted p-4 rounded-lg max-h-96 overflow-y-auto">{selectedTemplate.template_content}</pre>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => { navigator.clipboard.writeText(selectedTemplate.template_content); toast.success('Copied!'); }}>
                    <Copy className="h-4 w-4 mr-2" />Copy Content
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Email Template</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Template name" value={newTemplate.name} onChange={e => setNewTemplate(p => ({ ...p, name: e.target.value }))} />
            <Input placeholder="Email subject line" value={newTemplate.subject} onChange={e => setNewTemplate(p => ({ ...p, subject: e.target.value }))} />
            <Input placeholder="Category" value={newTemplate.category} onChange={e => setNewTemplate(p => ({ ...p, category: e.target.value }))} />
            <Textarea placeholder="Template body content..." rows={8} value={newTemplate.content} onChange={e => setNewTemplate(p => ({ ...p, content: e.target.value }))} />
            <Button onClick={() => createMutation.mutate(newTemplate)} disabled={createMutation.isPending || !newTemplate.name} className="w-full">
              {createMutation.isPending ? 'Creating...' : 'Create Template'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EmailTemplates;
