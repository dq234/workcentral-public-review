
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';
import EnhancedChatInterface from './EnhancedChatInterface';
import ChatErrorBoundary from './ChatErrorBoundary';

export const ChatToggle: React.FC = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const toggleChat = () => {
    setIsChatOpen(!isChatOpen);
    if (!isChatOpen) {
      setIsMinimized(false);
    }
  };

  const minimizeChat = () => {
    setIsMinimized(true);
    setIsChatOpen(false);
  };

  const closeChat = () => {
    setIsChatOpen(false);
    setIsMinimized(false);
  };

  return (
    <>
      {/* Chat Toggle Button */}
      {!isChatOpen && !isMinimized && (
        <Button
          onClick={toggleChat}
          className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300"
          size="icon"
          aria-label="Open chat"
        >
          <MessageSquare className="h-6 w-6 text-white" />
        </Button>
      )}

      {/* Minimized Chat Indicator */}
      {isMinimized && (
        <Button
          onClick={() => {
            setIsMinimized(false);
            setIsChatOpen(true);
          }}
          className="fixed bottom-6 right-6 z-40 h-12 w-12 rounded-full bg-primary/80 hover:bg-primary shadow-lg"
          size="icon"
          aria-label="Restore chat"
        >
          <MessageSquare className="h-5 w-5 text-white" />
        </Button>
      )}

      {/* Enhanced Chat Interface with Error Boundary */}
      {isChatOpen && (
        <ChatErrorBoundary>
          <EnhancedChatInterface
            onClose={closeChat}
            onMinimize={minimizeChat}
            isMinimized={isMinimized}
          />
        </ChatErrorBoundary>
      )}
    </>
  );
};

export default ChatToggle;
