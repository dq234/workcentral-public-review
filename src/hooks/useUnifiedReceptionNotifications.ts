import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useNotifications } from '@/context/UnifiedNotificationContext';
import { useAuth } from '@/hooks/useAuth';

export const useUnifiedReceptionNotifications = () => {
  const { addNotification } = useNotifications();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    // Subscribe to reception-specific real-time events
    const channels = [
      'reception_visitors',
      'visitor_security_checks',
      'visitor_preregistrations'
    ].map(table => {
      return supabase
        .channel(`${table}_reception_changes`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: table
          },
          (payload) => handleReceptionRealtimeEvent({ ...payload, table })
        )
        .subscribe();
    });

    return () => {
      channels.forEach(channel => {
        supabase.removeChannel(channel);
      });
    };
  }, [user, addNotification]);

  const handleReceptionRealtimeEvent = (payload: any) => {
    const { eventType, new: newRecord, old: oldRecord, table } = payload;
    
    let notification = null;
    
    switch (table) {
      case 'reception_visitors':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'New Visitor Arrival',
            message: `${newRecord.name} from ${newRecord.company || 'N/A'} has checked in`
          };
        } else if (eventType === 'UPDATE' && newRecord.status === 'checked_out') {
          notification = {
            type: 'info' as const,
            title: 'Visitor Departure',
            message: `${newRecord.name} has checked out`
          };
        }
        break;
        
      case 'visitor_security_checks':
        if (eventType === 'INSERT' && newRecord.status === 'requires_review') {
          notification = {
            type: 'warning' as const,
            title: 'Security Review Required',
            message: `Security check for ${newRecord.visitor_name || 'visitor'} requires review`
          };
        } else if (eventType === 'UPDATE' && newRecord.status === 'flagged') {
          notification = {
            type: 'error' as const,
            title: 'Security Alert',
            message: `Security concern flagged for ${newRecord.visitor_name || 'visitor'}`
          };
        }
        break;
        
      case 'visitor_preregistrations':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'New Pre-registration',
            message: `${newRecord.visitor_name} has pre-registered for ${new Date(newRecord.visit_date).toLocaleDateString()}`
          };
        } else if (eventType === 'UPDATE' && newRecord.status === 'approved') {
          notification = {
            type: 'success' as const,
            title: 'Pre-registration Approved',
            message: `Pre-registration for ${newRecord.visitor_name} has been approved`
          };
        }
        break;
    }
    
    if (notification) {
      addNotification(notification);
    }
  };
};