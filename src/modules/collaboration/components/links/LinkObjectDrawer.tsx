import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search, Link2, User, Ticket, AlertTriangle, Calendar, Receipt } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LinkObjectDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
  sourceType: 'message' | 'doc' | 'file';
  sourceId: string;
  hubId?: string;
  onLinked?: () => void;
}

type TargetType = 'booking' | 'member' | 'ticket' | 'incident' | 'invoice' | 'task';

interface LinkableObject {
  id: string;
  title: string;
  subtitle?: string;
  status?: string;
}

const TARGET_TYPES: { value: TargetType; label: string; icon: React.ReactNode }[] = [
  { value: 'booking', label: 'Booking', icon: <Calendar className="h-4 w-4" /> },
  { value: 'member', label: 'Member', icon: <User className="h-4 w-4" /> },
  { value: 'ticket', label: 'Ticket', icon: <Ticket className="h-4 w-4" /> },
  { value: 'incident', label: 'Incident', icon: <AlertTriangle className="h-4 w-4" /> },
  { value: 'invoice', label: 'Invoice', icon: <Receipt className="h-4 w-4" /> },
  { value: 'task', label: 'Task', icon: <Ticket className="h-4 w-4" /> },
];

export function LinkObjectDrawer({
  open,
  onOpenChange,
  workspaceId,
  sourceType,
  sourceId,
  hubId,
  onLinked,
}: LinkObjectDrawerProps) {
  const { toast } = useToast();
  const [targetType, setTargetType] = useState<TargetType>('ticket');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | ''>('');
  const [isLinking, setIsLinking] = useState(false);

  // Reset state when drawer opens
  useEffect(() => {
    if (open) {
      setSearchQuery('');
      setSelectedId(null);
      setLabel('');
      setSeverity('');
    }
  }, [open]);

  // Fetch linkable objects based on target type
  const { data: objects = [], isLoading } = useQuery({
    queryKey: ['linkable-objects', workspaceId, targetType, searchQuery],
    queryFn: async (): Promise<LinkableObject[]> => {
      const searchPattern = `%${searchQuery}%`;
      
      switch (targetType) {
        case 'booking': {
          const { data } = await (supabase
            .from('bookings' as any)
            .select('id, title, status, booking_date')
            .eq('workspace_id', workspaceId)
            .ilike('title', searchPattern)
            .order('booking_date', { ascending: false })
            .limit(20) as any);
          return (data || []).map((b: any) => ({
            id: b.id,
            title: b.title || 'Untitled Booking',
            subtitle: b.booking_date,
            status: b.status,
          }));
        }
        
        case 'member': {
          const { data } = await supabase
            .from('workspace_members')
            .select(`
              user_id,
              role,
              profiles:user_id (full_name, email)
            `)
            .eq('workspace_id', workspaceId)
            .limit(20);
          return (data || []).filter(m => {
            const profile = m.profiles as any;
            const name = profile?.full_name || '';
            const email = profile?.email || '';
            return name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                   email.toLowerCase().includes(searchQuery.toLowerCase());
          }).map(m => {
            const profile = m.profiles as any;
            return {
              id: m.user_id,
              title: profile?.full_name || 'Unknown User',
              subtitle: profile?.email,
              status: m.role,
            };
          });
        }
        
        case 'ticket': {
          const { data } = await (supabase
            .from('internal_tickets' as any)
            .select('id, title, status, priority')
            .eq('workspace_id', workspaceId)
            .ilike('title', searchPattern)
            .order('created_at', { ascending: false })
            .limit(20) as any);
          return (data || []).map((t: any) => ({
            id: t.id,
            title: t.title,
            subtitle: `Priority: ${t.priority}`,
            status: t.status,
          }));
        }
        
        case 'incident': {
          const { data } = await (supabase
            .from('service_incidents' as any)
            .select('id, title, status, severity')
            .eq('workspace_id', workspaceId)
            .ilike('title', searchPattern)
            .order('created_at', { ascending: false })
            .limit(20) as any);
          return (data || []).map((i: any) => ({
            id: i.id,
            title: i.title,
            subtitle: `Severity: ${i.severity}`,
            status: i.status,
          }));
        }
        
        case 'invoice': {
          const { data } = await (supabase
            .from('invoices' as any)
            .select('id, invoice_number, status, total_amount')
            .eq('workspace_id', workspaceId)
            .or(`invoice_number.ilike.${searchPattern}`)
            .order('created_at', { ascending: false })
            .limit(20) as any);
          return (data || []).map((i: any) => ({
            id: i.id,
            title: `Invoice #${i.invoice_number}`,
            subtitle: `₦${(i.total_amount || 0).toLocaleString()}`,
            status: i.status,
          }));
        }
        
        case 'task': {
          const { data } = await (supabase
            .from('project_tasks' as any)
            .select('id, title, status, priority')
            .eq('workspace_id', workspaceId)
            .ilike('title', searchPattern)
            .order('created_at', { ascending: false })
            .limit(20) as any);
          return (data || []).map((t: any) => ({
            id: t.id,
            title: t.title,
            subtitle: `Priority: ${t.priority}`,
            status: t.status,
          }));
        }
        
        default:
          return [];
      }
    },
    enabled: open && !!workspaceId,
  });

  const handleLink = async () => {
    if (!selectedId) return;
    
    setIsLinking(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('collaboration_object_links' as any)
        .insert({
          workspace_id: workspaceId,
          source_type: sourceType,
          source_id: sourceId,
          target_type: targetType,
          target_id: selectedId,
          hub_id: hubId || null,
          label: label || null,
          severity: severity || null,
          created_by: user.id,
        });

      if (error) throw error;

      toast({ title: 'Object linked successfully' });
      onLinked?.();
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: 'Failed to link object',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsLinking(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[540px]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            Link to Object
          </SheetTitle>
          <SheetDescription>
            Connect this {sourceType} to a Workcentral object for context tracking.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 py-4">
          {/* Target Type Selector */}
          <div className="space-y-2">
            <Label>Object Type</Label>
            <Select value={targetType} onValueChange={(v) => setTargetType(v as TargetType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TARGET_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      {type.icon}
                      {type.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Search */}
          <div className="space-y-2">
            <Label>Search {TARGET_TYPES.find(t => t.value === targetType)?.label}s</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Type to search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {/* Results */}
          <div className="space-y-2">
            <Label>Select Object</Label>
            <ScrollArea className="h-[200px] border rounded-md">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              ) : objects.length === 0 ? (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                  No results found
                </div>
              ) : (
                <div className="p-2 space-y-1">
                  {objects.map((obj) => (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => setSelectedId(obj.id)}
                      className={`w-full text-left p-2 rounded-md text-sm transition-colors ${
                        selectedId === obj.id
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{obj.title}</div>
                          {obj.subtitle && (
                            <div className={`text-xs ${selectedId === obj.id ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                              {obj.subtitle}
                            </div>
                          )}
                        </div>
                        {obj.status && (
                          <Badge variant={selectedId === obj.id ? 'secondary' : 'outline'} className="text-xs">
                            {obj.status}
                          </Badge>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Optional Label */}
          <div className="space-y-2">
            <Label>Label (optional)</Label>
            <Input
              placeholder="e.g., Internet outage, Suite 300 renewal"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>

          {/* Severity */}
          <div className="space-y-2">
            <Label>Severity (optional)</Label>
            <Select value={severity} onValueChange={(v) => setSeverity(v as any)}>
              <SelectTrigger>
                <SelectValue placeholder="Select severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleLink} disabled={!selectedId || isLinking}>
            {isLinking && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Link Object
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
