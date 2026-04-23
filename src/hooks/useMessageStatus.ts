
import { useState, useCallback, useEffect } from 'react';
import { useWebSocketConnection } from './useWebSocketConnection';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

export interface MessageStatusInfo {
  messageId: string;
  status: MessageStatus;
  timestamp: Date;
  error?: string;
}

export const useMessageStatus = (sessionId: string) => {
  const [messageStatuses, setMessageStatuses] = useState<Map<string, MessageStatusInfo>>(new Map());
  const { sendMessage } = useWebSocketConnection(sessionId);

  // Update message status
  const updateMessageStatus = useCallback((messageId: string, status: MessageStatus, error?: string) => {
    setMessageStatuses(prev => {
      const newMap = new Map(prev);
      newMap.set(messageId, {
        messageId,
        status,
        timestamp: new Date(),
        error
      });
      return newMap;
    });
  }, []);

  // Send delivery confirmation
  const confirmDelivery = useCallback((messageId: string) => {
    updateMessageStatus(messageId, 'delivered');
    sendMessage({
      type: 'delivery_status',
      sessionId,
      messageId,
      content: 'delivered'
    });
  }, [sessionId, sendMessage, updateMessageStatus]);

  // Send read receipt
  const markAsRead = useCallback((messageId: string) => {
    updateMessageStatus(messageId, 'read');
    sendMessage({
      type: 'read_receipt',
      sessionId,
      messageId,
      content: 'read'
    });
  }, [sessionId, sendMessage, updateMessageStatus]);

  // Handle incoming status updates
  const handleStatusUpdate = useCallback((messageId: string, status: MessageStatus) => {
    updateMessageStatus(messageId, status);
  }, [updateMessageStatus]);

  // Get status for a specific message
  const getMessageStatus = useCallback((messageId: string): MessageStatus => {
    return messageStatuses.get(messageId)?.status || 'sending';
  }, [messageStatuses]);

  // Get all message statuses
  const getAllStatuses = useCallback(() => {
    return Array.from(messageStatuses.values());
  }, [messageStatuses]);

  return {
    messageStatuses: messageStatuses,
    updateMessageStatus,
    confirmDelivery,
    markAsRead,
    handleStatusUpdate,
    getMessageStatus,
    getAllStatuses
  };
};
