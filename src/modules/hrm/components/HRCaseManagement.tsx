import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Ticket,
  Plus,
  Search,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Send,
  User,
  Calendar,
  Filter,
  MoreVertical,
  XCircle,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { format, formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface HRCase {
  id: string;
  case_number: string;
  subject: string;
  description: string | null;
  category: string;
  priority: string;
  status: string;
  reporter_id: string | null;
  assignee_id: string | null;
  employee_id: string | null;
  resolution: string | null;
  resolved_at: string | null;
  due_date: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
}

interface CaseComment {
  id: string;
  case_id: string;
  user_id: string | null;
  content: string;
  is_internal: boolean;
  created_at: string;
}

const CATEGORIES = [
  { value: 'general', label: 'General Inquiry' },
  { value: 'payroll', label: 'Payroll Issue' },
  { value: 'benefits', label: 'Benefits Question' },
  { value: 'leave', label: 'Leave Request' },
  { value: 'complaint', label: 'Complaint' },
  { value: 'policy', label: 'Policy Clarification' },
  { value: 'onboarding', label: 'Onboarding' },
  { value: 'offboarding', label: 'Offboarding' },
  { value: 'performance', label: 'Performance Issue' },
  { value: 'other', label: 'Other' },
];

const PRIORITIES = [
  { value: 'low', label: 'Low', color: 'bg-blue-500/10 text-blue-700' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-500/10 text-yellow-700' },
  { value: 'high', label: 'High', color: 'bg-orange-500/10 text-orange-700' },
  { value: 'urgent', label: 'Urgent', color: 'bg-red-500/10 text-red-700' },
];

const STATUSES = [
  { value: 'open', label: 'Open', color: 'bg-blue-500', icon: AlertCircle },
  { value: 'in_progress', label: 'In Progress', color: 'bg-yellow-500', icon: Clock },
  { value: 'pending', label: 'Pending', color: 'bg-purple-500', icon: Clock },
  { value: 'resolved', label: 'Resolved', color: 'bg-green-500', icon: CheckCircle2 },
  { value: 'closed', label: 'Closed', color: 'bg-gray-500', icon: XCircle },
];

const HRCaseManagement: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedCase, setSelectedCase] = useState<HRCase | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newComment, setNewComment] = useState('');

  // Form state for new case
  const [newCase, setNewCase] = useState({
    subject: '',
    description: '',
    category: 'general',
    priority: 'medium',
  });

  // Fetch cases
  const { data: cases = [], isLoading } = useQuery({
    queryKey: ['hr_cases'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hr_cases')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as HRCase[];
    },
  });

  // Fetch comments for selected case
  const { data: comments = [] } = useQuery({
    queryKey: ['hr_case_comments', selectedCase?.id],
    queryFn: async () => {
      if (!selectedCase) return [];
      const { data, error } = await supabase
        .from('hr_case_comments')
        .select('*')
        .eq('case_id', selectedCase.id)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as CaseComment[];
    },
    enabled: !!selectedCase,
  });

  // Create case mutation
  const createCaseMutation = useMutation({
    mutationFn: async (caseData: typeof newCase) => {
      const { data: workspace } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .eq('user_id', user?.id)
        .single();

      if (!workspace?.workspace_id) {
        throw new Error('No workspace found');
      }

      const { data, error } = await supabase
        .from('hr_cases')
        .insert({
          subject: caseData.subject,
          description: caseData.description,
          category: caseData.category,
          priority: caseData.priority,
          workspace_id: workspace.workspace_id,
          reporter_id: user?.id,
          case_number: '', // Auto-generated by trigger
        } as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr_cases'] });
      setIsCreateDialogOpen(false);
      setNewCase({ subject: '', description: '', category: 'general', priority: 'medium' });
      toast.success('Case created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create case: ' + error.message);
    },
  });

  // Update case status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const updates: Partial<HRCase> = { status };
      if (status === 'resolved' || status === 'closed') {
        updates.resolved_at = new Date().toISOString();
      }
      const { error } = await supabase
        .from('hr_cases')
        .update(updates)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr_cases'] });
      toast.success('Status updated');
    },
  });

  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async ({ caseId, content }: { caseId: string; content: string }) => {
      const { error } = await supabase
        .from('hr_case_comments')
        .insert({
          case_id: caseId,
          user_id: user?.id,
          content,
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr_case_comments', selectedCase?.id] });
      setNewComment('');
      toast.success('Comment added');
    },
  });

  // Filter cases
  const filteredCases = cases.filter(c => {
    const matchesSearch = searchTerm === '' || 
      c.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.case_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Stats
  const stats = {
    total: cases.length,
    open: cases.filter(c => c.status === 'open').length,
    inProgress: cases.filter(c => c.status === 'in_progress').length,
    resolved: cases.filter(c => c.status === 'resolved' || c.status === 'closed').length,
  };

  const getPriorityStyle = (priority: string) => {
    return PRIORITIES.find(p => p.value === priority)?.color || '';
  };

  const getStatusConfig = (status: string) => {
    return STATUSES.find(s => s.value === status) || STATUSES[0];
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-muted-foreground">Total Cases</div>
              </div>
              <Ticket className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">{stats.open}</div>
                <div className="text-sm text-muted-foreground">Open</div>
              </div>
              <AlertCircle className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-yellow-600">{stats.inProgress}</div>
                <div className="text-sm text-muted-foreground">In Progress</div>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
                <div className="text-sm text-muted-foreground">Resolved</div>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Cases List */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <CardTitle className="flex items-center gap-2">
                <Ticket className="h-5 w-5" />
                HR Cases
              </CardTitle>
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-48">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search cases..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    {STATUSES.map(s => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      New Case
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New HR Case</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="subject">Subject</Label>
                        <Input
                          id="subject"
                          value={newCase.subject}
                          onChange={(e) => setNewCase(prev => ({ ...prev, subject: e.target.value }))}
                          placeholder="Brief description of the issue"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Category</Label>
                          <Select 
                            value={newCase.category} 
                            onValueChange={(v) => setNewCase(prev => ({ ...prev, category: v }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {CATEGORIES.map(c => (
                                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Priority</Label>
                          <Select 
                            value={newCase.priority} 
                            onValueChange={(v) => setNewCase(prev => ({ ...prev, priority: v }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {PRIORITIES.map(p => (
                                <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={newCase.description}
                          onChange={(e) => setNewCase(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Provide more details about the issue..."
                          rows={4}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button 
                        onClick={() => createCaseMutation.mutate(newCase)}
                        disabled={!newCase.subject || createCaseMutation.isPending}
                      >
                        Create Case
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px]">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : filteredCases.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Ticket className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No cases found</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredCases.map(hrCase => {
                    const statusConfig = getStatusConfig(hrCase.status);
                    const StatusIcon = statusConfig.icon;
                    return (
                      <div
                        key={hrCase.id}
                        className={cn(
                          "p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md",
                          selectedCase?.id === hrCase.id ? "border-primary bg-primary/5" : "hover:border-primary/50"
                        )}
                        onClick={() => setSelectedCase(hrCase)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-mono text-muted-foreground">
                                {hrCase.case_number}
                              </span>
                              <Badge variant="outline" className={getPriorityStyle(hrCase.priority)}>
                                {hrCase.priority}
                              </Badge>
                            </div>
                            <div className="font-medium truncate">{hrCase.subject}</div>
                            <div className="text-sm text-muted-foreground mt-1">
                              {CATEGORIES.find(c => c.value === hrCase.category)?.label}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className={cn("w-2 h-2 rounded-full", statusConfig.color)} />
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(hrCase.created_at), { addSuffix: true })}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Case Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Case Details</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedCase ? (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-mono text-muted-foreground mb-1">
                    {selectedCase.case_number}
                  </div>
                  <div className="font-semibold text-lg">{selectedCase.subject}</div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className={getPriorityStyle(selectedCase.priority)}>
                    {selectedCase.priority}
                  </Badge>
                  <Badge variant="outline">
                    {CATEGORIES.find(c => c.value === selectedCase.category)?.label}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select 
                    value={selectedCase.status} 
                    onValueChange={(v) => updateStatusMutation.mutate({ id: selectedCase.id, status: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map(s => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedCase.description && (
                  <div>
                    <Label className="text-muted-foreground text-xs">Description</Label>
                    <p className="text-sm mt-1">{selectedCase.description}</p>
                  </div>
                )}

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Created {format(new Date(selectedCase.created_at), 'PPp')}</span>
                </div>

                {/* Comments */}
                <div className="border-t pt-4 mt-4">
                  <Label className="flex items-center gap-2 mb-3">
                    <MessageSquare className="h-4 w-4" />
                    Comments ({comments.length})
                  </Label>
                  <ScrollArea className="h-40 mb-3">
                    <div className="space-y-3">
                      {comments.map(comment => (
                        <div key={comment.id} className="bg-muted/50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-xs">
                                <User className="h-3 w-3" />
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                            </span>
                          </div>
                          <p className="text-sm">{comment.content}</p>
                        </div>
                      ))}
                      {comments.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          No comments yet
                        </p>
                      )}
                    </div>
                  </ScrollArea>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newComment.trim()) {
                          addCommentMutation.mutate({ caseId: selectedCase.id, content: newComment });
                        }
                      }}
                    />
                    <Button 
                      size="icon"
                      onClick={() => {
                        if (newComment.trim()) {
                          addCommentMutation.mutate({ caseId: selectedCase.id, content: newComment });
                        }
                      }}
                      disabled={!newComment.trim() || addCommentMutation.isPending}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Ticket className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Select a case to view details</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HRCaseManagement;
