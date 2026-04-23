
import { useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useNotifications } from '@/context/NotificationContext';
import { useAuth } from '@/hooks/useAuth';

export const useRealTimeNotifications = () => {
  const { addNotification } = useNotifications();
  const { user } = useAuth();

  const handleRealtimeEvent = useCallback((payload: any) => {
    const { eventType, new: newRecord, old: oldRecord, table } = payload;
    
    // Generate notification based on the event
    let notification = null;
    
    switch (table) {
      case 'internal_leads':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'New Lead Added',
            message: `New lead: ${newRecord.name} from ${newRecord.company}`
          };
        }
        break;
        
      case 'internal_tickets':
        if (eventType === 'INSERT') {
          notification = {
            type: 'warning' as const,
            title: 'New Support Ticket',
            message: `Priority: ${newRecord.priority} - ${newRecord.title}`
          };
        } else if (eventType === 'UPDATE' && newRecord.status === 'resolved') {
          notification = {
            type: 'success' as const,
            title: 'Ticket Resolved',
            message: `Ticket resolved: ${newRecord.title}`
          };
        }
        break;
        
      case 'expenses':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'New Expense Submitted',
            message: `${newRecord.title} - ₦${newRecord.amount}`
          };
        } else if (eventType === 'UPDATE' && newRecord.status === 'approved') {
          notification = {
            type: 'success' as const,
            title: 'Expense Approved',
            message: `${newRecord.title} has been approved`
          };
        }
        break;
        
      case 'leaves':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'Leave Request Submitted',
            message: `${newRecord.leave_type} leave for ${newRecord.days_requested} days`
          };
        } else if (eventType === 'UPDATE' && oldRecord.status !== newRecord.status) {
          notification = {
            type: newRecord.status === 'approved' ? 'success' as const : 'warning' as const,
            title: 'Leave Request Updated',
            message: `Leave request ${newRecord.status}`
          };
        }
        break;
        
      case 'contracts':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'New Contract Added',
            message: `${newRecord.title} with ${newRecord.counterparty}`
          };
        } else if (eventType === 'UPDATE' && newRecord.status === 'signed') {
          notification = {
            type: 'success' as const,
            title: 'Contract Signed',
            message: `${newRecord.title} has been signed`
          };
        }
        break;
        
      case 'performance_metrics':
        if (eventType === 'UPDATE' && newRecord.status !== oldRecord.status) {
          notification = {
            type: newRecord.status === 'achieved' ? 'success' as const : 'warning' as const,
            title: 'KPI Status Updated',
            message: `${newRecord.metric_name} is now ${newRecord.status}`
          };
        }
        break;
    }
    
    if (notification) {
      addNotification(notification);
    }
  }, [addNotification]);

  useEffect(() => {
    if (!user) return;

    const channels = [
      'internal_leads',
      'internal_deals',
      'internal_tickets',
      'expenses',
      'leaves',
      'contracts',
      'performance_metrics',
      'okr_goals'
    ].map(table => {
      return supabase
        .channel(`${table}_changes`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: table
          },
          (payload) => handleRealtimeEvent({ ...payload, table })
        )
        .subscribe();
    });

    return () => {
      channels.forEach(channel => {
        supabase.removeChannel(channel);
      });
    };
  }, [user, handleRealtimeEvent]);
};
