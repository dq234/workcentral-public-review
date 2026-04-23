
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useChatAnalytics } from './useChatAnalytics';

interface ChannelConfig {
  type: 'chat' | 'whatsapp' | 'sms' | 'email';
  recipient?: string;
  enabled: boolean;
}

interface OmnichannelMessage {
  id: string;
  content: string;
  channel: string;
  recipient?: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  created_at: string;
  metadata?: any;
}

export const useOmnichannelMessaging = () => {
  const [currentChannel, setCurrentChannel] = useState<ChannelConfig>({
    type: 'chat',
    enabled: true
  });
  const [messages, setMessages] = useState<OmnichannelMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { trackChatEvent } = useChatAnalytics();

  const sendMessage = useCallback(async (
    content: string, 
    channel: ChannelConfig,
    sessionId?: string
  ) => {
    setIsLoading(true);
    
    try {
      console.log(`Sending ${channel.type} message:`, { content, channel });

      // Create message record
      const messageData = {
        content,
        channel: channel.type,
        recipient: channel.recipient,
        status: 'pending' as const,
        metadata: {
          sessionId,
          timestamp: new Date().toISOString(),
          source: 'chat_widget'
        }
      };

      // For demo purposes, we'll simulate different channel behaviors
      let messageStatus: 'sent' | 'failed' = 'sent';
      let statusMessage = '';

      switch (channel.type) {
        case 'chat':
          statusMessage = 'Message sent via live chat';
          break;
          
        case 'whatsapp':
          // Simulate WhatsApp Business API call
          if (!channel.recipient) {
            throw new Error('WhatsApp recipient required');
          }
          
          // In production, this would call WhatsApp Business API
          // await whatsappAPI.sendMessage(channel.recipient, content);
          statusMessage = `WhatsApp message sent to ${channel.recipient}`;
          break;
          
        case 'sms':
          // Simulate SMS API call
          if (!channel.recipient) {
            throw new Error('SMS recipient required');
          }
          
          // In production, this would call SMS service (Twilio, etc.)
          // await smsAPI.sendMessage(channel.recipient, content);
          statusMessage = `SMS sent to ${channel.recipient}`;
          break;
          
        case 'email':
          // Simulate email sending
          if (!channel.recipient) {
            throw new Error('Email recipient required');
          }
          
          // In production, this would call email service
          // await emailAPI.sendMessage(channel.recipient, content);
          statusMessage = `Email sent to ${channel.recipient}`;
          break;
          
        default:
          throw new Error(`Unsupported channel: ${channel.type}`);
      }

      // Update message status
      const finalMessage: OmnichannelMessage = {
        id: `msg_${Date.now()}`,
        ...messageData,
        status: messageStatus,
        created_at: new Date().toISOString()
      };

      setMessages(prev => [...prev, finalMessage]);

      // Track the event
      await trackChatEvent('omnichannel_message_sent', {
        channel: channel.type,
        recipient: channel.recipient,
        sessionId,
        messageLength: content.length
      });

      toast.success('Message Sent', {
        description: statusMessage
      });

      console.log('Omnichannel message sent successfully:', finalMessage);
      return finalMessage;

    } catch (error) {
      console.error('Error sending omnichannel message:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Failed to send message';
      
      toast.error('Message Failed', {
        description: errorMessage
      });

      // Track the error
      await trackChatEvent('omnichannel_message_failed', {
        channel: channel.type,
        recipient: channel.recipient,
        error: errorMessage,
        sessionId
      });

      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [trackChatEvent]);

  const handleChannelChange = useCallback((newChannel: ChannelConfig) => {
    setCurrentChannel(newChannel);
    console.log('Channel changed to:', newChannel);
    
    toast.info('Channel Updated', {
      description: `Switched to ${newChannel.type} channel`
    });
  }, []);

  const getChannelHistory = useCallback(async (channelType: string, recipient?: string) => {
    try {
      // In production, this would fetch from database
      // const { data, error } = await supabase
      //   .from('omnichannel_messages')
      //   .select('*')
      //   .eq('channel', channelType)
      //   .eq('recipient', recipient)
      //   .order('created_at', { ascending: true });

      // For now, return filtered local messages
      const filteredMessages = messages.filter(msg => 
        msg.channel === channelType && 
        (!recipient || msg.recipient === recipient)
      );

      return filteredMessages;
    } catch (error) {
      console.error('Error fetching channel history:', error);
      return [];
    }
  }, [messages]);

  return {
    currentChannel,
    messages,
    isLoading,
    sendMessage,
    handleChannelChange,
    getChannelHistory
  };
};
