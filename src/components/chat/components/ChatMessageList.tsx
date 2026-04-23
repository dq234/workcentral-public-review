
import React, { useRef, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import ChatMessage from '../ChatMessage';

interface ChatMessageData {
  id: string;
  content: string;
  message_type: 'user' | 'ai' | 'system' | 'human_agent';
  created_at: string;
  session_id: string;
  metadata?: Record<string, any>;
}

interface ChatMessageListProps {
  messages: ChatMessageData[];
  className?: string;
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({
  messages,
  className = ''
}) => {
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <ScrollArea className={`h-[300px] p-2 rounded ${className}`}>
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}
      <div ref={chatBottomRef} />
    </ScrollArea>
  );
};

export default ChatMessageList;
