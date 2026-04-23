import { useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useNotifications } from '@/context/UnifiedNotificationContext';
import { useAuth } from '@/hooks/useAuth';

interface RealtimeEvent {
  eventType: string;
  new: any;
  old: any;
  table: string;
}

export const useUnifiedRealTimeNotifications = () => {
  const { addNotification } = useNotifications();
  const { user } = useAuth();

  const handleRealtimeEvent = useCallback(async (payload: RealtimeEvent) => {
    const { eventType, new: newRecord, old: oldRecord, table } = payload;
    
    if (!user) return;
    
    // Generate notification based on the event
    let notification = null;
    
    switch (table) {
      case 'internal_leads':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'New Lead Added',
            message: `New lead: ${newRecord.name} from ${newRecord.company}`,
            category: 'crm',
            data: { leadId: newRecord.id, table }
          };
        }
        break;
        
      case 'internal_tickets':
        if (eventType === 'INSERT') {
          notification = {
            type: 'warning' as const,
            title: 'New Support Ticket',
            message: `Priority: ${newRecord.priority} - ${newRecord.title}`,
            category: 'support',
            data: { ticketId: newRecord.id, table }
          };
        } else if (eventType === 'UPDATE' && newRecord.status === 'resolved') {
          notification = {
            type: 'success' as const,
            title: 'Ticket Resolved',
            message: `Ticket resolved: ${newRecord.title}`,
            category: 'support',
            data: { ticketId: newRecord.id, table }
          };
        }
        break;
        
      case 'expenses':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'New Expense Submitted',
            message: `${newRecord.title} - ₦${newRecord.amount}`,
            category: 'finance',
            data: { expenseId: newRecord.id, table }
          };
        } else if (eventType === 'UPDATE' && newRecord.status === 'approved') {
          notification = {
            type: 'success' as const,
            title: 'Expense Approved',
            message: `${newRecord.title} has been approved`,
            category: 'finance',
            data: { expenseId: newRecord.id, table }
          };
        }
        break;
        
      case 'leaves':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'Leave Request Submitted',
            message: `${newRecord.leave_type} leave for ${newRecord.days_requested} days`,
            category: 'hr',
            data: { leaveId: newRecord.id, table }
          };
        } else if (eventType === 'UPDATE' && oldRecord.status !== newRecord.status) {
          notification = {
            type: newRecord.status === 'approved' ? 'success' as const : 'warning' as const,
            title: 'Leave Request Updated',
            message: `Leave request ${newRecord.status}`,
            category: 'hr',
            data: { leaveId: newRecord.id, table }
          };
        }
        break;
        
      case 'contracts':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'New Contract Added',
            message: `${newRecord.title} with ${newRecord.counterparty}`,
            category: 'legal',
            data: { contractId: newRecord.id, table }
          };
        } else if (eventType === 'UPDATE' && newRecord.status === 'signed') {
          notification = {
            type: 'success' as const,
            title: 'Contract Signed',
            message: `${newRecord.title} has been signed`,
            category: 'legal',
            data: { contractId: newRecord.id, table }
          };
        }
        break;
        
      case 'performance_metrics':
        if (eventType === 'UPDATE' && newRecord.status !== oldRecord.status) {
          notification = {
            type: newRecord.status === 'achieved' ? 'success' as const : 'warning' as const,
            title: 'KPI Status Updated',
            message: `${newRecord.metric_name} is now ${newRecord.status}`,
            category: 'hr',
            data: { metricId: newRecord.id, table }
          };
        }
        break;

      case 'reception_visitors':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'New Visitor Checked In',
            message: `${newRecord.visitor_name} from ${newRecord.company} has arrived`,
            category: 'reception',
            data: { visitorId: newRecord.id, table }
          };
        }
        break;

      case 'recruitment_applications':
        if (eventType === 'INSERT') {
          notification = {
            type: 'info' as const,
            title: 'New Job Application',
            message: `New application received for position`,
            category: 'recruitment',
            data: { applicationId: newRecord.id, table }
          };
        }
        break;

      case 'finance_invoices':
        if (eventType === 'UPDATE' && oldRecord.status !== newRecord.status && newRecord.status === 'paid') {
          notification = {
            type: 'success' as const,
            title: 'Invoice Paid',
            message: `Invoice #${newRecord.invoice_number} has been paid`,
            category: 'finance',
            data: { invoiceId: newRecord.id, table }
          };
        }
        break;
    }
    
    if (notification) {
      await addNotification(notification);
    }
  }, [addNotification, user]);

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
      'okr_goals',
      'reception_visitors',
      'recruitment_applications',
      'finance_invoices',
      'sales_deals',
      'projects'
    ].map(table => {
      return supabase
        .channel(`${table}_notifications`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: table
          },
          (payload) => handleRealtimeEvent({ 
            eventType: payload.eventType, 
            new: payload.new, 
            old: payload.old, 
            table 
          })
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