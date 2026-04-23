
import React from 'react';
import { MessageAttachment } from './MessageAttachment';
import { ChatMessage } from '@/types/chat';

interface ChatMessageProps {
  message: ChatMessage;
  className?: string;
}

export const ChatMessageComponent: React.FC<ChatMessageProps> = ({
  message,
  className = ''
}) => {
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getMessageAlignment = () => {
    return message.message_type === 'user' ? 'justify-end' : 'justify-start';
  };

  const getMessageStyles = () => {
    switch (message.message_type) {
      case 'user':
        return 'bg-blue-500 text-white rounded-br-none';
      case 'ai':
        return 'bg-gray-100 text-gray-800 rounded-bl-none';
      case 'system':
        return 'bg-yellow-100 text-yellow-800 rounded-md border border-yellow-200';
      case 'human_agent':
        return 'bg-green-100 text-green-800 rounded-bl-none border border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 rounded-bl-none';
    }
  };

  const getMessageLabel = () => {
    switch (message.message_type) {
      case 'system':
        return 'System';
      case 'human_agent':
        return 'Agent';
      default:
        return null;
    }
  };

  return (
    <div
      className={`flex ${getMessageAlignment()} ${className}`}
    >
      <div
        className={`max-w-[75%] rounded-lg p-3 ${getMessageStyles()}`}
      >
        {/* Message Label for system/agent messages */}
        {getMessageLabel() && (
          <div className="text-xs font-semibold mb-1 opacity-70">
            {getMessageLabel()}
          </div>
        )}
        
        {/* Message Content */}
        {message.content && (
          <p className="text-sm whitespace-pre-wrap mb-2">{message.content}</p>
        )}
        
        {/* Attachments */}
        {message.metadata?.attachments && message.metadata.attachments.length > 0 && (
          <div className="space-y-2 mb-2">
            {message.metadata.attachments.map((attachment: any, index: number) => (
              <MessageAttachment
                key={index}
                attachment={attachment}
                className={message.message_type === 'user' ? 'bg-white/10' : ''}
              />
            ))}
          </div>
        )}
        
        {/* Message Footer */}
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs opacity-70">
            {formatTime(message.created_at)}
          </p>
          {message.metadata?.provider && (
            <span className="text-xs opacity-70">
              {message.metadata.provider}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessageComponent;
