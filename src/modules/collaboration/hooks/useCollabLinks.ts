import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export type LinkTargetType = 'task' | 'ticket' | 'incident';

export interface CollabObjectLink {
  id: string;
  workspace_id: string;
  source_type: string;
  source_id: string;
  target_type: LinkTargetType;
  target_id: string;
  created_by: string;
  created_at: string;
  // Joined fields for display
  target_title?: string;
  target_status?: string;
  target_priority?: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  priority?: string;
  due_date?: string;
  assigned_to?: string;
  project_id?: string;
}

export interface CreateTicketPayload {
  title: string;
  description?: string;
  priority?: string;
  category?: string;
  assigned_to?: string;
}

export interface CreateIncidentPayload {
  title: string;
  description?: string;
  severity?: string;
}

export function useCollabLinks(workspaceId: string | undefined, messageId?: string) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch links for a specific message
  const linksQuery = useQuery({
    queryKey: ['collab-links', messageId],
    queryFn: async () => {
      if (!messageId) return [];
      
      // Use type assertion for the new table
      const { data, error } = await (supabase
        .from('collaboration_object_links' as any)
        .select('*')
        .eq('source_id', messageId)
        .order('created_at', { ascending: false })) as any;

      if (error) throw error;

      // Enrich with target details
      const enrichedLinks = await Promise.all(
        (data || []).map(async (link: any) => {
          let targetTitle = '';
          let targetStatus = '';
          let targetPriority = '';

          if (link.target_type === 'task') {
            const { data: task } = await supabase
              .from('project_tasks')
              .select('title, status, priority')
              .eq('id', link.target_id)
              .single();
            if (task) {
              targetTitle = task.title;
              targetStatus = task.status || 'open';
              targetPriority = task.priority || 'medium';
            }
          } else if (link.target_type === 'ticket') {
            const { data: ticket } = await supabase
              .from('internal_tickets')
              .select('title, status, priority')
              .eq('id', link.target_id)
              .single();
            if (ticket) {
              targetTitle = ticket.title;
              targetStatus = ticket.status || 'open';
              targetPriority = ticket.priority || 'medium';
            }
          } else if (link.target_type === 'incident') {
            const { data: incident } = await supabase
              .from('service_incidents')
              .select('title, status, severity')
              .eq('id', link.target_id)
              .single();
            if (incident) {
              targetTitle = incident.title;
              targetStatus = incident.status || 'open';
              targetPriority = incident.severity || 'medium';
            }
          }

          return {
            ...link,
            target_title: targetTitle,
            target_status: targetStatus,
            target_priority: targetPriority,
          } as CollabObjectLink;
        })
      );

      return enrichedLinks;
    },
    enabled: !!messageId,
  });

  // Create task and link it
  const createTaskAndLink = useMutation({
    mutationFn: async ({
      messageId,
      payload,
    }: {
      messageId: string;
      payload: CreateTaskPayload;
    }) => {
      if (!workspaceId) throw new Error('No workspace selected');
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Create the task - cast priority to the enum type
      const priorityValue = (payload.priority || 'medium') as 'low' | 'medium' | 'high' | 'urgent';
      const statusValue = 'open' as const;
      
      const { data: task, error: taskError } = await (supabase
        .from('project_tasks')
        .insert({
          title: payload.title,
          description: payload.description,
          priority: priorityValue,
          due_date: payload.due_date,
          assigned_to: payload.assigned_to,
          project_id: payload.project_id,
          status: statusValue,
        } as any)
        .select()
        .single()) as { data: { id: string } | null; error: any };

      if (taskError) throw taskError;

      // Create the link using type assertion
      const { error: linkError } = await (supabase
        .from('collaboration_object_links' as any)
        .insert({
          workspace_id: workspaceId,
          source_type: 'message',
          source_id: messageId,
          target_type: 'task',
          target_id: task.id,
          created_by: user.id,
        })) as any;

      if (linkError) throw linkError;

      return task;
    },
    onSuccess: () => {
      toast({ title: 'Task created and linked successfully' });
      queryClient.invalidateQueries({ queryKey: ['collab-links'] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to create task',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Create ticket and link it
  const createTicketAndLink = useMutation({
    mutationFn: async ({
      messageId,
      payload,
    }: {
      messageId: string;
      payload: CreateTicketPayload;
    }) => {
      if (!workspaceId) throw new Error('No workspace selected');
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Create the ticket
      const { data: ticket, error: ticketError } = await supabase
        .from('internal_tickets')
        .insert({
          title: payload.title,
          description: payload.description,
          priority: payload.priority || 'medium',
          category: payload.category,
          assigned_to: payload.assigned_to,
          reporter_id: user.id,
          status: 'open',
        })
        .select()
        .single();

      if (ticketError) throw ticketError;

      // Create the link
      const { error: linkError } = await (supabase
        .from('collaboration_object_links' as any)
        .insert({
          workspace_id: workspaceId,
          source_type: 'message',
          source_id: messageId,
          target_type: 'ticket',
          target_id: ticket.id,
          created_by: user.id,
        })) as any;

      if (linkError) throw linkError;

      return ticket;
    },
    onSuccess: () => {
      toast({ title: 'Ticket created and linked successfully' });
      queryClient.invalidateQueries({ queryKey: ['collab-links'] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to create ticket',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Create incident and link it
  const createIncidentAndLink = useMutation({
    mutationFn: async ({
      messageId,
      payload,
    }: {
      messageId: string;
      payload: CreateIncidentPayload;
    }) => {
      if (!workspaceId) throw new Error('No workspace selected');
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Create the incident
      const { data: incident, error: incidentError } = await supabase
        .from('service_incidents')
        .insert({
          title: payload.title,
          description: payload.description,
          severity: payload.severity || 'medium',
          status: 'investigating',
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (incidentError) throw incidentError;

      // Create the link
      const { error: linkError } = await (supabase
        .from('collaboration_object_links' as any)
        .insert({
          workspace_id: workspaceId,
          source_type: 'message',
          source_id: messageId,
          target_type: 'incident',
          target_id: incident.id,
          created_by: user.id,
        })) as any;

      if (linkError) throw linkError;

      return incident;
    },
    onSuccess: () => {
      toast({ title: 'Incident created and linked successfully' });
      queryClient.invalidateQueries({ queryKey: ['collab-links'] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to create incident',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return {
    links: linksQuery.data || [],
    linksLoading: linksQuery.isLoading,
    createTaskAndLink,
    createTicketAndLink,
    createIncidentAndLink,
  };
}
