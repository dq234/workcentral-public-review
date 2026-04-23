
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, MessageSquare, History, Send } from 'lucide-react';
import { ChannelSelector, ChannelConfig } from './ChannelSelector';
import { MessageChannelIndicator } from './MessageChannelIndicator';
import { useOmnichannelMessaging } from '@/hooks/useOmnichannelMessaging';

interface OmnichannelWidgetProps {
  sessionId?: string;
  onClose?: () => void;
  className?: string;
}

export const OmnichannelWidget: React.FC<OmnichannelWidgetProps> = ({
  sessionId,
  onClose,
  className = ''
}) => {
  const {
    currentChannel,
    messages,
    isLoading,
    sendMessage,
    handleChannelChange,
    getChannelHistory
  } = useOmnichannelMessaging();

  const [activeTab, setActiveTab] = useState('setup');

  // Convert between different ChannelConfig types
  const convertToOmnichannelChannel = (channel: ChannelConfig) => {
    const typeMapping: Record<string, 'chat' | 'whatsapp' | 'sms' | 'email'> = {
      'chat': 'chat',
      'email': 'email', 
      'sms': 'sms',
      'voice': 'chat', // Map voice to chat as fallback
      'video': 'chat', // Map video to chat as fallback
      'social': 'whatsapp' // Map social to whatsapp as fallback
    };

    return {
      type: typeMapping[channel.type] || 'chat',
      enabled: true,
      recipient: undefined
    };
  };

  const handleSendMessage = async (message: string, channel: ChannelConfig) => {
    try {
      const channelConfig = convertToOmnichannelChannel(channel);
      await sendMessage(message, channelConfig, sessionId);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleChannelSwitch = (channel: ChannelConfig) => {
    const channelConfig = convertToOmnichannelChannel(channel);
    handleChannelChange(channelConfig);
  };

  // Convert current channel back to display format
  const getDisplayChannel = (): ChannelConfig => {
    return {
      id: 'web-chat',
      name: 'Web Chat',
      type: 'chat',
      icon: <MessageSquare className="h-4 w-4" />,
      status: 'active'
    };
  };

  return (
    <Card className={`w-full max-w-2xl ${className}`}>
      <CardHeader className="flex flex-row items-center justify-between p-4">
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Omnichannel Communication
        </CardTitle>
        <div className="flex items-center gap-2">
          <MessageChannelIndicator 
            channel={getDisplayChannel()} 
            messageType="system"
          />
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              ×
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="setup" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Setup
            </TabsTrigger>
            <TabsTrigger value="send" className="flex items-center gap-2">
              <Send className="h-4 w-4" />
              Send
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="setup" className="mt-4">
            <ChannelSelector
              currentChannel={getDisplayChannel()}
              onChannelChange={handleChannelSwitch}
            />
          </TabsContent>

          <TabsContent value="send" className="mt-4">
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium mb-2">Quick Send</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Send a message through the currently selected channel
                </p>
                <ChannelSelector
                  currentChannel={getDisplayChannel()}
                  onChannelChange={handleChannelSwitch}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Message History</h3>
                <Badge variant="outline">{messages.length} messages</Badge>
              </div>
              
              {messages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No messages sent yet</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {messages.map((message) => (
                    <div key={message.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <MessageChannelIndicator 
                          channel={{
                            id: message.channel,
                            name: message.channel,
                            type: 'chat',
                            icon: <MessageSquare className="h-4 w-4" />,
                            status: 'active' as const
                          }}
                          messageType="user"
                        />
                        <Badge 
                          variant={message.status === 'sent' ? 'default' : 'destructive'}
                          className="text-xs"
                        >
                          {message.status}
                        </Badge>
                      </div>
                      <p className="text-sm mb-1">{message.content}</p>
                      {message.recipient && (
                        <p className="text-xs text-muted-foreground">
                          To: {message.recipient}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {new Date(message.created_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default OmnichannelWidget;
