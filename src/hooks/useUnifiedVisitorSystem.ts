import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { notificationService } from '@/services/notificationService';
import { performIdempotentCheckIn } from '@/lib/idempotentCheckIn';
import type { ReceptionVisitor } from '@/hooks/useReceptionData';
import type { Visitor } from '@/pages/reception/visitors/types';

// Unified visitor interface that bridges old and new systems
export interface UnifiedVisitor {
  id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  company?: string;
  visitor_type: 'business' | 'interview' | 'delivery' | 'service_provider' | 'vip';
  purpose_of_visit: string;
  host_name?: string;
  host_email?: string;
  status: 'expected' | 'checked_in' | 'checked_out' | 'cancelled';
  check_in_time?: string;
  check_out_time?: string;
  photo_url?: string;
  qr_code?: string;
  badge_number?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  created_at: string;
  updated_at?: string;
  workspace_id: string;
  visitor_token?: string;
  visit_count?: number;
  source: 'reception' | 'enhanced' | 'legacy';
}

export const useUnifiedVisitorSystem = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Main query that fetches data from both old and new systems
  const query = useQuery({
    queryKey: ['unified_visitor_data'],
    queryFn: async () => {
      if (!user) throw new Error('User not authenticated');

      // Get user's workspace
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.id)
        .single();

      if (!profile?.workspace_id) {
        throw new Error('No workspace found');
      }

      // Fetch from both systems in parallel
      const [
        { data: receptionVisitors },
        { data: visitorProfiles },
        { data: visitorVisits },
        { data: preregistrations }
      ] = await Promise.all([
        // Legacy reception system
        supabase
          .from('reception_visitors')
          .select('*')
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false }),
        
        // Enhanced system - visitor profiles
        supabase
          .from('visitor_profiles')
          .select(`
            *,
            visitor_visits!visitor_visits_visitor_profile_id_fkey(*)
          `)
          .order('created_at', { ascending: false }),
        
        // Enhanced system - recent visits
        supabase
          .from('visitor_visits')
          .select(`
            *,
            visitor_profiles!visitor_visits_visitor_profile_id_fkey(*)
          `)
          .order('check_in_time', { ascending: false })
          .limit(100),
        
        // Preregistrations
        supabase
          .from('visitor_preregistrations')
          .select('*')
          .order('visit_date', { ascending: true })
      ]);

      // Transform and unify data
      const unifiedVisitors: UnifiedVisitor[] = [];

      // Add reception visitors (legacy system)
      if (receptionVisitors) {
        receptionVisitors.forEach((visitor: any) => {
          unifiedVisitors.push({
            ...visitor,
            source: 'reception' as const,
            workspace_id: visitor.workspace_id,
            visitor_type: visitor.visitor_type || 'business',
            purpose_of_visit: visitor.purpose_of_visit || visitor.purpose || '',
            status: visitor.status || 'expected'
          });
        });
      }

      // Add enhanced system visitors
      if (visitorVisits) {
        visitorVisits.forEach((visit: any) => {
          const profile = visit.visitor_profiles;
          if (profile) {
            unifiedVisitors.push({
              id: visit.id,
              first_name: profile.first_name || '',
              last_name: profile.last_name || '',
              email: profile.email,
              phone: profile.phone_number,
              company: profile.company,
              visitor_type: visit.visitor_type || 'business',
              purpose_of_visit: visit.purpose_of_visit || '',
              host_name: visit.host_name,
              status: visit.status === 'active' ? 'checked_in' : 
                     visit.status === 'completed' ? 'checked_out' : 'expected',
              check_in_time: visit.check_in_time,
              check_out_time: visit.check_out_time,
              photo_url: profile.photo_url,
              qr_code: profile.qr_code,
              badge_number: visit.badge_number,
              emergency_contact_name: visit.emergency_contact_name,
              emergency_contact_phone: visit.emergency_contact_phone,
              notes: visit.notes,
              created_at: visit.created_at,
              workspace_id: profile.workspace_id || profile.workspace_id,
              visitor_token: profile.visitor_token,
              visit_count: profile.visit_count,
              source: 'enhanced' as const
            });
          }
        });
      }

      return {
        visitors: unifiedVisitors,
        preregistrations: preregistrations || [],
        workspaceId: profile.workspace_id,
        stats: {
          total: unifiedVisitors.length,
          checkedIn: unifiedVisitors.filter(v => v.status === 'checked_in').length,
          expected: unifiedVisitors.filter(v => v.status === 'expected').length,
          todayTotal: unifiedVisitors.filter(v => 
            new Date(v.check_in_time || v.created_at).toDateString() === new Date().toDateString()
          ).length
        }
      };
    },
    enabled: !!user,
    refetchInterval: 30 * 1000, // Real-time updates
    retry: 3,
    retryDelay: 1000,
  });

  // Unified check-in mutation with duplicate prevention
  const checkInVisitorMutation = useMutation({
    mutationFn: async (visitorData: Partial<UnifiedVisitor>) => {
      if (!user?.id) throw new Error('User not authenticated');

      // Use idempotent check-in system to prevent duplicates
      const result = await performIdempotentCheckIn({
        first_name: visitorData.first_name || '',
        last_name: visitorData.last_name || '',
        email: visitorData.email || null,
        phone: visitorData.phone || null,
        company: visitorData.company || null,
        purpose_of_visit: visitorData.purpose_of_visit || 'General visit',
        visitor_type: visitorData.visitor_type || 'business',
        host_name: visitorData.host_name || null,
        person_profile_id: null // Will be determined by idempotent function
      });

      if (!result.success) {
        throw new Error(result.message);
      }

      return result.visitor;
    },
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ['unified_visitor_data'] });
      
      if (user) {
        try {
          await notificationService.createNotification(
            user.id,
            'Visitor Checked In',
            `New visitor has been checked in successfully`,
            'info',
            'visitor_checkin',
            { visit_id: data }
          );
        } catch (error) {
          console.error('Error creating notification:', error);
        }
      }
      
      toast({
        title: "Success",
        description: "Visitor checked in successfully",
      });
    },
    onError: (error) => {
      console.error('Check-in error:', error);
      toast({
        title: "Error",
        description: "Failed to check in visitor",
        variant: "destructive",
      });
    }
  });

  // Unified check-out mutation
  const checkOutVisitorMutation = useMutation({
    mutationFn: async (visitorId: string) => {
      const checkoutTime = new Date().toISOString();
      // Determine which system to use based on visitor source
      const visitor = query.data?.visitors.find(v => v.id === visitorId);
      
      let result;
      if (visitor?.source === 'reception') {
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
        result = data;
      } else {
        const { data, error } = await supabase
          .from('visitor_visits')
          .update({
            status: 'completed',
            check_out_time: checkoutTime
          })
          .eq('id', visitorId)
          .select()
          .single();
        
        if (error) throw error;
        result = data;
      }

      // Sync checkout to canonical_visitor_visits table
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const canonicalTable = supabase.from('canonical_visitor_visits') as any;
      await canonicalTable.update({ check_out_at: checkoutTime }).eq('source_visit_id', visitorId);

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unified_visitor_data'] });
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

  return {
    ...query.data,
    isLoading: query.isLoading,
    error: query.error,
    checkInVisitor: checkInVisitorMutation.mutate,
    isCheckingIn: checkInVisitorMutation.isPending,
    checkOutVisitor: checkOutVisitorMutation.mutate,
    isCheckingOut: checkOutVisitorMutation.isPending,
    // Helper functions
    getActiveVisitors: () => query.data?.visitors?.filter(v => v.status === 'checked_in') || [],
    getTodaysVisitors: () => query.data?.visitors?.filter(v => 
      new Date(v.check_in_time || v.created_at).toDateString() === new Date().toDateString()
    ) || [],
    getVisitorsBySource: (source: 'reception' | 'enhanced' | 'legacy') => 
      query.data?.visitors?.filter(v => v.source === source) || []
  };
};