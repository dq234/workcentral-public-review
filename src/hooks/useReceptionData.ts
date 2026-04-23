import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';
import { notificationService } from '@/services/notificationService';
import { useEffect, useCallback, useMemo } from 'react';


// ==================== TYPE DEFINITIONS ====================
type UUID = string;

// Typed payload for visitor check-in mutation
interface CheckInVisitorPayload {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  company?: string;
  visitor_type?: string;
  purpose_of_visit?: string;
  host_name?: string;
  host_email?: string;
  host_department?: string;
  expected_duration?: number;
  notes?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  additional_notes?: string;
  photo_url?: string;
  security_check_passed?: boolean;
  security_notes?: string;
  [key: string]: unknown;
}

// Typed payload for pre-registration creation
interface CreatePreregistrationPayload {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  company?: string;
  visit_date: string;
  purpose_of_visit?: string;
  host_email?: string;
  visitor_type?: string;
  additional_notes?: string;
  [key: string]: unknown;
}

// Typed update payload for security checks
interface SecurityCheckUpdate {
  status?: string;
  notes?: string | null;
  updated_at?: string;
  reviewed_by?: UUID | null;
  reviewed_at?: string | null;
  [key: string]: unknown;
}

interface UpdateSecurityCheckPayload {
  id: UUID;
  updates: SecurityCheckUpdate;
}

// Typed update payload for pre-registrations
interface PreregistrationUpdate {
  status?: string;
  host_id?: UUID | null;
  visit_date?: string | null;
  notes?: string | null;
  updated_at?: string;
  [key: string]: unknown;
}

interface UpdatePreregistrationPayload {
  id: UUID;
  updates: PreregistrationUpdate;
}


export interface ReceptionVisitor {
  id: string;
  workspace_id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  company?: string;
  visitor_type: 'business' | 'interview' | 'delivery' | 'service_provider' | 'vip' | 'contractor' | 'guest';
  purpose_of_visit: string;
  host_name?: string;
  host_email?: string;
  host_department?: string;
  expected_duration?: number;
  status: 'expected' | 'checked_in' | 'checked_out' | 'cancelled' | 'overdue' | 'security_hold';
  check_in_time?: string;
  check_out_time?: string;
  photo_url?: string;
  badge_number?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface VisitorPreregistration {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  company?: string;
  visit_date: string;
  purpose_of_visit?: string;
  host_email?: string;
  visitor_type?: string;
  status: 'pending' | 'approved' | 'checked_in' | 'cancelled';
  qr_code?: string;
  additional_notes?: string;
  created_at: string;
  created_by?: string;
}

/**
 * Returns the effective workspace ID for reception operations.
 * 
 * Rule 4: Always uses the org workspace ID from env var first,
 * falling back to the user's active workspace for multi-tenant.
 * This prevents workspace scatter from user profile assignments.
 */
const useReceptionWorkspaceId = (): string | null => {
  const orgWorkspaceId = import.meta.env.VITE_ORG_WORKSPACE_ID;
  const { activeWorkspace } = useWorkspace();
  return orgWorkspaceId || activeWorkspace?.id || null;
};

export const useReceptionData = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Dynamic workspace — no more hardcoded ID
  const workspaceId = useReceptionWorkspaceId();

  const query = useQuery({
    queryKey: ['reception_data', workspaceId],
    queryFn: async () => {
      if (!workspaceId) {
        throw new Error('No workspace selected. Please select a workspace to view reception data.');
      }

      // Get all reception-related data in parallel
      const [visitorsQuery, preregQuery, notificationsQuery, securityChecksQuery, analyticsQuery] = await Promise.all([
        supabase
          .from('reception_visitors')
          .select('*')
          .eq('workspace_id', workspaceId)
          .order('created_at', { ascending: false }),
        
        supabase
          .from('visitor_preregistrations')
          .select('*')
          .order('visit_date', { ascending: true }),
        
        supabase
          .from('visitor_notifications')
          .select('*')
          .eq('workspace_id', workspaceId)
          .order('created_at', { ascending: false })
          .limit(50),
        
        supabase
          .from('visitor_security_checks')
          .select('*')
          .eq('workspace_id', workspaceId)
          .order('created_at', { ascending: false }),
        
        supabase
          .from('reception_analytics')
          .select('*')
          .eq('workspace_id', workspaceId)
          .order('date', { ascending: false })
          .limit(30)
      ]);

      return {
        visitors: visitorsQuery.data || [],
        preregistrations: (preregQuery.data || []) as any[],
        notifications: notificationsQuery.data || [],
        securityChecks: securityChecksQuery.data || [],
        analytics: analyticsQuery.data || [],
        workspaceId,
      };
    },
    enabled: !!user && !!workspaceId,
    refetchInterval: 30 * 1000,
    retry: 3,
    retryDelay: 1000,
  });

  const checkInVisitorMutation = useMutation({
    mutationFn: async (visitorData: CheckInVisitorPayload) => {
      if (!workspaceId) {
        throw new Error('No workspace selected. Please select a workspace first.');
      }

      const { data, error } = await supabase
        .from('reception_visitors')
        .insert({
          first_name: visitorData.first_name,
          last_name: visitorData.last_name,
          email: visitorData.email,
          phone: visitorData.phone,
          company: visitorData.company,
          visitor_type: visitorData.visitor_type as 'business' | 'interview' | 'delivery' | 'service_provider' | 'vip' | 'contractor' | 'guest',
          purpose_of_visit: visitorData.purpose_of_visit || '',
          host_name: visitorData.host_name,
          host_email: visitorData.host_email,
          host_department: visitorData.host_department,
          expected_duration: visitorData.expected_duration,
          notes: visitorData.notes,
          emergency_contact_name: visitorData.emergency_contact_name,
          emergency_contact_phone: visitorData.emergency_contact_phone,
          photo_url: visitorData.photo_url,
          workspace_id: workspaceId,
          status: 'checked_in',
          check_in_time: new Date().toISOString(),
          visitor_token: `V${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`
        })
        .select()
        .single();

      if (error) {
        console.error('Check-in error:', error);
        if (error.message?.includes('location_id') || error.code === '42703') {
          throw new Error('Database migration missing: reception_visitors.location_id. Please apply pending migrations.');
        }
        throw new Error(error.message || 'Failed to check in visitor');
      }
      return data;
    },
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ['reception_data', workspaceId] });
      
      if (user) {
        try {
          await notificationService.createNotification(
            user.id,
            'Visitor Checked In',
            `${data.first_name} ${data.last_name} from ${data.company || 'N/A'} has checked in`,
            'info',
            'reception_visitor_checkin',
            { visitor_id: data.id, visitor_name: `${data.first_name} ${data.last_name}` }
          );

          if ((data as any).host_email) {
            await supabase.functions.invoke('send-reception-notification', {
              body: {
                type: 'visitor_checkin',
                host_email: (data as any).host_email,
                host_name: (data as any).host_name || 'Host',
                visitor_name: `${data.first_name} ${data.last_name}`,
                visitor_company: data.company,
                check_in_time: data.check_in_time,
                purpose: data.purpose_of_visit
              }
            });
          }
        } catch (error) {
          console.error('Error creating notification:', error);
        }
      }
      
      toast({
        title: "Success",
        description: "Visitor checked in successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to check in visitor",
        variant: "destructive",
      });
    }
  });

  const checkOutVisitorMutation = useMutation({
    mutationFn: async (visitorId: string) => {
      const checkoutTime = new Date().toISOString();

      const { data, error } = await supabase
        .from('reception_visitors')
        .update({
          status: 'checked_out',
          check_out_time: checkoutTime
        })
        .eq('id', visitorId)
        .select()
        .single();

      if (error) throw error;

      // Sync checkout to canonical_visitor_visits via SECURITY DEFINER RPC
      await supabase.rpc('rpc_canonical_visitor_checkout', {
        p_visit_id: visitorId,
        p_checked_out_at: checkoutTime,
      });

      return data;
    },
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ['reception_data', workspaceId] });
      
      if (user) {
        try {
          await notificationService.createNotification(
            user.id,
            'Visitor Checked Out',
            `${data.first_name} ${data.last_name} has checked out`,
            'info',
            'reception_visitor_checkout',
            { visitor_id: data.id, visitor_name: `${data.first_name} ${data.last_name}` }
          );

          if ((data as any).host_email) {
            await supabase.functions.invoke('send-reception-notification', {
              body: {
                type: 'visitor_checkout',
                host_email: (data as any).host_email,
                host_name: (data as any).host_name || 'Host',
                visitor_name: `${data.first_name} ${data.last_name}`,
                check_out_time: data.check_out_time
              }
            });

            const { data: hostProfile } = await supabase
              .from('profiles')
              .select('telegram_chat_id')
              .eq('email', (data as any).host_email)
              .maybeSingle();

            if (hostProfile?.telegram_chat_id) {
              await supabase.functions.invoke('send-telegram-notification', {
                body: {
                  chatId: hostProfile.telegram_chat_id,
                  message: `Your visitor has checked out`,
                  visitorName: `${data.first_name} ${data.last_name}`,
                  hostName: (data as any).host_name || 'Host',
                  checkOutTime: new Date(data.check_out_time).toLocaleString()
                }
              });
            }
          }
        } catch (error) {
          console.error('Error creating notification:', error);
        }
      }
      
      toast({
        title: "Success",
        description: "Visitor checked out successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to check out visitor",
        variant: "destructive",
      });
    }
  });

  const createPreregistrationMutation = useMutation({
    mutationFn: async (preregData: CreatePreregistrationPayload) => {
      const { data, error } = await supabase
        .from('visitor_preregistrations')
        .insert({
          first_name: preregData.first_name,
          last_name: preregData.last_name,
          email: preregData.email,
          phone: preregData.phone,
          company: preregData.company || '',
          visit_date: preregData.visit_date,
          purpose_of_visit: preregData.purpose_of_visit || '',
          host_email: preregData.host_email || '',
          visitor_type: preregData.visitor_type || 'guest',
          additional_notes: preregData.additional_notes,
          created_by: user?.id
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_data', workspaceId] });
      toast({
        title: "Success",
        description: "Pre-registration created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create pre-registration",
        variant: "destructive",
      });
    }
  });

  const updateSecurityCheckMutation = useMutation({
    mutationFn: async ({ id, updates }: UpdateSecurityCheckPayload) => {
      const { data, error } = await supabase
        .from('visitor_security_checks')
        .update({
          ...updates,
          checked_by: user?.id
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_data', workspaceId] });
      toast({ title: "Success", description: "Security check updated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update security check", variant: "destructive" });
    }
  });

  const updatePreregistrationMutation = useMutation({
    mutationFn: async ({ id, updates }: UpdatePreregistrationPayload) => {
      const { data, error } = await supabase
        .from('visitor_preregistrations')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_data', workspaceId] });
      toast({ title: "Success", description: "Pre-registration updated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update pre-registration", variant: "destructive" });
    }
  });

  // Real-time subscriptions
  useEffect(() => {
    if (!user || !workspaceId) return;

    const channelId = `reception_realtime_${workspaceId}`;
    
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reception_visitors',
          filter: `workspace_id=eq.${workspaceId}`
        },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ['reception_data', workspaceId] });
          
          if (payload.eventType === 'INSERT') {
            const visitor = payload.new as ReceptionVisitor;
            toast({
              title: "New Visitor",
              description: `${visitor.first_name} ${visitor.last_name} just checked in`,
            });
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'visitor_preregistrations' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['reception_data', workspaceId] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'visitor_notifications',
          filter: `workspace_id=eq.${workspaceId}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['reception_data', workspaceId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, workspaceId, queryClient, toast]);

  // Memoized helpers
  const getActiveVisitors = useCallback(() => {
    return query.data?.visitors?.filter(v => v.status === 'checked_in') || [];
  }, [query.data?.visitors]);

  const getPendingPreregistrations = useCallback(() => {
    return query.data?.preregistrations?.filter(p => p.status === 'pending') || [];
  }, [query.data?.preregistrations]);

  const getTodaysVisitors = useCallback(() => {
    return query.data?.visitors?.filter(v => {
      const checkInTime = v.check_in_time;
      if (!checkInTime) return false;
      return new Date(checkInTime).toDateString() === new Date().toDateString();
    }) || [];
  }, [query.data?.visitors]);

  const getSecurityAlerts = useCallback(() => {
    return query.data?.securityChecks?.filter(s => s.status === 'requires_review') || [];
  }, [query.data?.securityChecks]);

  const hasWorkspaceAccess = useMemo(() => {
    return !!workspaceId;
  }, [workspaceId]);

  return {
    ...query.data,
    isLoading: query.isLoading,
    error: query.error,
    hasWorkspaceAccess,
    workspaceId,
    checkInVisitor: checkInVisitorMutation.mutate,
    isCheckingIn: checkInVisitorMutation.isPending,
    checkOutVisitor: checkOutVisitorMutation.mutate,
    isCheckingOut: checkOutVisitorMutation.isPending,
    createPreregistration: createPreregistrationMutation.mutate,
    isCreatingPreregistration: createPreregistrationMutation.isPending,
    updateSecurityCheck: updateSecurityCheckMutation.mutate,
    isUpdatingSecurityCheck: updateSecurityCheckMutation.isPending,
    updatePreregistration: updatePreregistrationMutation.mutate,
    isUpdatingPreregistration: updatePreregistrationMutation.isPending,
    getActiveVisitors,
    getPendingPreregistrations,
    getTodaysVisitors,
    getSecurityAlerts
  };
};
