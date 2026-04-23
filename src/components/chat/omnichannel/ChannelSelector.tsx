
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, 
  Mail, 
  Phone, 
  Video,
  MessageCircle,
  Users
} from 'lucide-react';

export interface ChannelConfig {
  id: string;
  name: string;
  type: 'chat' | 'email' | 'sms' | 'voice' | 'video' | 'social';
  icon: React.ReactNode;
  status: 'active' | 'inactive' | 'busy';
  unreadCount?: number;
}

interface ChannelSelectorProps {
  currentChannel: ChannelConfig;
  onChannelChange: (channel: ChannelConfig) => void;
  className?: string;
}

const defaultChannels: ChannelConfig[] = [
  {
    id: 'web-chat',
    name: 'Web Chat',
    type: 'chat',
    icon: <MessageSquare className="h-4 w-4" />,
    status: 'active'
  },
  {
    id: 'email',
    name: 'Email',
    type: 'email',
    icon: <Mail className="h-4 w-4" />,
    status: 'active',
    unreadCount: 3
  },
  {
    id: 'sms',
    name: 'SMS',
    type: 'sms',
    icon: <MessageCircle className="h-4 w-4" />,
    status: 'active'
  },
  {
    id: 'voice',
    name: 'Voice',
    type: 'voice',
    icon: <Phone className="h-4 w-4" />,
    status: 'inactive'
  }
];

export const ChannelSelector: React.FC<ChannelSelectorProps> = ({
  currentChannel,
  onChannelChange,
  className = ''
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'busy': return 'bg-yellow-500';
      case 'inactive': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-xs font-medium text-gray-600">Channel:</span>
      <div className="flex items-center gap-1">
        {defaultChannels.map((channel) => (
          <Button
            key={channel.id}
            variant={currentChannel.id === channel.id ? "default" : "ghost"}
            size="sm"
            onClick={() => onChannelChange(channel)}
            className="relative h-8 px-3 text-xs"
          >
            <div className="flex items-center gap-1">
              {channel.icon}
              <span>{channel.name}</span>
              {channel.unreadCount && channel.unreadCount > 0 && (
                <Badge variant="destructive" className="h-4 w-4 p-0 text-xs">
                  {channel.unreadCount}
                </Badge>
              )}
            </div>
            <div 
              className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${getStatusColor(channel.status)}`}
            />
          </Button>
        ))}
      </div>
    </div>
  );
};

export default ChannelSelector;
