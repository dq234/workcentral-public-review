
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, 
  Mail, 
  Phone, 
  MessageCircle,
  Bot,
  User
} from 'lucide-react';
import { ChannelConfig } from './ChannelSelector';

interface MessageChannelIndicatorProps {
  channel: ChannelConfig;
  messageType: 'user' | 'ai' | 'system';
  className?: string;
}

export const MessageChannelIndicator: React.FC<MessageChannelIndicatorProps> = ({
  channel,
  messageType,
  className = ''
}) => {
  const getChannelIcon = () => {
    switch (channel.type) {
      case 'chat': return <MessageSquare className="h-3 w-3" />;
      case 'email': return <Mail className="h-3 w-3" />;
      case 'sms': return <MessageCircle className="h-3 w-3" />;
      case 'voice': return <Phone className="h-3 w-3" />;
      default: return <MessageSquare className="h-3 w-3" />;
    }
  };

  const getMessageTypeIcon = () => {
    switch (messageType) {
      case 'user': return <User className="h-3 w-3" />;
      case 'ai': return <Bot className="h-3 w-3" />;
      default: return null;
    }
  };

  const getChannelColor = () => {
    switch (channel.type) {
      case 'chat': return 'bg-blue-100 text-blue-700';
      case 'email': return 'bg-green-100 text-green-700';
      case 'sms': return 'bg-purple-100 text-purple-700';
      case 'voice': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className={`flex items-center gap-2 mb-1 ${className}`}>
      <Badge 
        variant="secondary" 
        className={`text-xs px-2 py-0.5 ${getChannelColor()}`}
      >
        <div className="flex items-center gap-1">
          {getChannelIcon()}
          <span>{channel.name}</span>
        </div>
      </Badge>
      
      {messageType !== 'system' && (
        <div className="flex items-center gap-1 text-xs text-gray-500">
          {getMessageTypeIcon()}
          <span className="capitalize">{messageType}</span>
        </div>
      )}
    </div>
  );
};

export default MessageChannelIndicator;
