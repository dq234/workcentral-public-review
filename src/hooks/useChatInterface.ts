
import { useState, useCallback } from 'react';

export interface ChatInterfaceState {
  isOpen: boolean;
  isMinimized: boolean;
  currentView: 'home' | 'chat' | 'faqs' | 'articles';
  unreadCount: number;
}

export const useChatInterface = () => {
  const [state, setState] = useState<ChatInterfaceState>({
    isOpen: false,
    isMinimized: false,
    currentView: 'home',
    unreadCount: 0
  });

  const openChat = useCallback(() => {
    setState(prev => ({
      ...prev,
      isOpen: true,
      isMinimized: false,
      unreadCount: 0
    }));
  }, []);

  const closeChat = useCallback(() => {
    setState(prev => ({
      ...prev,
      isOpen: false,
      isMinimized: false
    }));
  }, []);

  const minimizeChat = useCallback(() => {
    setState(prev => ({
      ...prev,
      isMinimized: !prev.isMinimized
    }));
  }, []);

  const setView = useCallback((view: ChatInterfaceState['currentView']) => {
    setState(prev => ({
      ...prev,
      currentView: view
    }));
  }, []);

  const incrementUnreadCount = useCallback(() => {
    setState(prev => ({
      ...prev,
      unreadCount: prev.unreadCount + 1
    }));
  }, []);

  const resetUnreadCount = useCallback(() => {
    setState(prev => ({
      ...prev,
      unreadCount: 0
    }));
  }, []);

  return {
    state,
    openChat,
    closeChat,
    minimizeChat,
    setView,
    incrementUnreadCount,
    resetUnreadCount
  };
};
