
import { useState, useEffect, useCallback, useRef } from 'react';
import { useWebSocketConnection } from './useWebSocketConnection';

export interface TypingUser {
  userId: string;
  username: string;
  lastTyped: Date;
}

export const useTypingIndicator = (sessionId: string, currentUserId: string) => {
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const { sendMessage } = useWebSocketConnection(sessionId);
  
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const cleanupIntervalRef = useRef<NodeJS.Timeout>();

  // Start typing indicator
  const startTyping = useCallback(() => {
    if (!isTyping) {
      setIsTyping(true);
      sendMessage({
        type: 'typing',
        sessionId,
        userId: currentUserId,
        content: 'start_typing'
      });
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing after 3 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 3000);
  }, [isTyping, sendMessage, sessionId, currentUserId]);

  // Stop typing indicator
  const stopTyping = useCallback(() => {
    if (isTyping) {
      setIsTyping(false);
      sendMessage({
        type: 'typing',
        sessionId,
        userId: currentUserId,
        content: 'stop_typing'
      });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, [isTyping, sendMessage, sessionId, currentUserId]);

  // Handle incoming typing events
  const handleTypingEvent = useCallback((userId: string, username: string, action: string) => {
    if (userId === currentUserId) return; // Ignore own typing events

    setTypingUsers(prev => {
      const filtered = prev.filter(user => user.userId !== userId);
      
      if (action === 'start_typing') {
        return [...filtered, {
          userId,
          username,
          lastTyped: new Date()
        }];
      }
      
      return filtered;
    });
  }, [currentUserId]);

  // Cleanup old typing indicators
  useEffect(() => {
    cleanupIntervalRef.current = setInterval(() => {
      const now = new Date();
      setTypingUsers(prev => 
        prev.filter(user => {
          const timeDiff = now.getTime() - user.lastTyped.getTime();
          return timeDiff < 5000; // Remove if older than 5 seconds
        })
      );
    }, 1000);

    return () => {
      if (cleanupIntervalRef.current) {
        clearInterval(cleanupIntervalRef.current);
      }
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTyping();
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [stopTyping]);

  return {
    typingUsers,
    isTyping,
    startTyping,
    stopTyping,
    handleTypingEvent
  };
};
