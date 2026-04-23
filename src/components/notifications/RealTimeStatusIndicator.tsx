
import React, { useState, useEffect } from 'react';
import { Badge } from "@/components/ui/badge";
import { Wifi, WifiOff, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const RealTimeStatusIndicator: React.FC = () => {
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connecting');
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    // Monitor Supabase connection status
    const channel = supabase.channel('connection-status');
    
    channel
      .on('system', {}, (payload) => {
        if (payload.event === 'CONNECTED') {
          setConnectionStatus('connected');
          setLastUpdate(new Date());
        } else if (payload.event === 'DISCONNECTED') {
          setConnectionStatus('disconnected');
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setConnectionStatus('connected');
          setLastUpdate(new Date());
        } else if (status === 'CLOSED') {
          setConnectionStatus('disconnected');
        }
      });

    // Heartbeat to check connection
    const heartbeat = setInterval(() => {
      const now = new Date();
      const timeDiff = now.getTime() - lastUpdate.getTime();
      
      // If no updates for more than 30 seconds, consider disconnected
      if (timeDiff > 30000 && connectionStatus === 'connected') {
        setConnectionStatus('disconnected');
      }
    }, 5000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(heartbeat);
    };
  }, [connectionStatus, lastUpdate]);

  const getStatusConfig = () => {
    switch (connectionStatus) {
      case 'connected':
        return {
          icon: <Wifi className="h-3 w-3" />,
          text: 'Live',
          variant: 'default' as const,
          className: 'bg-green-100 text-green-800'
        };
      case 'disconnected':
        return {
          icon: <WifiOff className="h-3 w-3" />,
          text: 'Offline',
          variant: 'destructive' as const,
          className: 'bg-red-100 text-red-800'
        };
      case 'connecting':
        return {
          icon: <AlertCircle className="h-3 w-3" />,
          text: 'Connecting...',
          variant: 'secondary' as const,
          className: 'bg-yellow-100 text-yellow-800'
        };
    }
  };

  const config = getStatusConfig();

  return (
    <Badge className={`${config.className} flex items-center gap-1`}>
      {config.icon}
      {config.text}
    </Badge>
  );
};

export default RealTimeStatusIndicator;
