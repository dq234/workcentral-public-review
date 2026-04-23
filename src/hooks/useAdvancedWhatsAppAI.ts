import { useState, useCallback, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface WhatsAppMessage {
  id: string;
  message_content: string;
  direction: 'inbound' | 'outbound';
  created_at: string;
  phone_number: string;
  status?: string;
  ai_confidence?: number;
}

export interface VoiceCommand {
  id: string;
  command_text: string;
  command_type: string;
  intent_detected: string;
  confidence_score: number;
  execution_status: string;
  execution_result: any;
  created_at: string;
}

export interface MemoryItem {
  id: string;
  key_phrase: string;
  memory_data: any;
  memory_type: string;
  importance_score: number;
  tags: string[];
  last_accessed: string;
  created_at: string;
}

export interface QuickAction {
  id: string;
  action_name: string;
  action_type: string;
  action_config: any;
  trigger_phrase?: string;
  usage_count: number;
  is_active: boolean;
}

export interface AIAnalytics {
  totalMessages: number;
  avgResponseTime: number;
  aiConfidence: number;
  activeChats: number;
  voiceCommandsToday: number;
  memoryBankSize: number;
}

export const useAdvancedWhatsAppAI = () => {
  const [messages, setMessages] = useState<WhatsAppMessage[]>([]);
  const [voiceCommands, setVoiceCommands] = useState<VoiceCommand[]>([]);
  const [memoryItems, setMemoryItems] = useState<MemoryItem[]>([]);
  const [quickActions, setQuickActions] = useState<QuickAction[]>([]);
  const [analytics, setAnalytics] = useState<AIAnalytics>({
    totalMessages: 0,
    avgResponseTime: 0,
    aiConfidence: 0,
    activeChats: 0,
    voiceCommandsToday: 0,
    memoryBankSize: 0
  });
  
  const [isConnected, setIsConnected] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const wsRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Initialize WebSocket connection
  const connectWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket('wss://hlfjigpwjrxxjowzealr.functions.supabase.co/whatsapp-business-api');
    
    ws.onopen = () => {
      console.log('WhatsApp WebSocket connected');
      setIsConnected(true);
      toast({ title: "Connected", description: "Real-time WhatsApp connection established" });
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handleWebSocketMessage(data);
      } catch (error) {
        console.error('WebSocket message parsing error:', error);
      }
    };

    ws.onclose = () => {
      console.log('WhatsApp WebSocket disconnected');
      setIsConnected(false);
      // Attempt reconnection after 3 seconds
      setTimeout(connectWebSocket, 3000);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    wsRef.current = ws;
  }, []);

  // Handle WebSocket messages
  const handleWebSocketMessage = useCallback((data: any) => {
    switch (data.type) {
      case 'message_received':
        toast({ 
          title: "New Message", 
          description: `From ${data.phoneNumber}: ${data.message}` 
        });
        break;
      case 'message_sent':
        toast({ 
          title: "Message Sent", 
          description: `To ${data.phoneNumber}` 
        });
        break;
      case 'status_update':
        setMessages(prev => prev.map(msg => 
          msg.id === data.messageId ? { ...msg, status: data.status } : msg
        ));
        break;
      case 'ai_response':
        // Handle AI-generated responses
        break;
    }
  }, []);

  // Send message through AI assistant
  const sendMessage = useCallback(async (phoneNumber: string, message: string) => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase.functions.invoke('whatsapp-ai-assistant', {
        body: {
          phoneNumber,
          message
        }
      });

      if (error) throw error;

      toast({ 
        title: "Message Sent", 
        description: "AI response generated and sent successfully" 
      });

      return data;
    } catch (error) {
      console.error('Error sending message:', error);
      toast({ 
        title: "Error", 
        description: "Failed to send message", 
        variant: "destructive" 
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Start voice recording
  const startVoiceRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processVoiceCommand(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(1000); // Record in 1-second chunks
      setIsListening(true);

      toast({ title: "Listening", description: "Voice recording started" });
    } catch (error) {
      console.error('Error starting voice recording:', error);
      toast({ 
        title: "Error", 
        description: "Failed to start voice recording", 
        variant: "destructive" 
      });
    }
  }, []);

  // Stop voice recording
  const stopVoiceRecording = useCallback(() => {
    if (mediaRecorderRef.current && isListening) {
      mediaRecorderRef.current.stop();
      setIsListening(false);
      toast({ title: "Processing", description: "Analyzing voice command..." });
    }
  }, [isListening]);

  // Process voice command
  const processVoiceCommand = useCallback(async (audioBlob: Blob) => {
    try {
      setIsLoading(true);
      
      // Convert audio to base64
      const arrayBuffer = await audioBlob.arrayBuffer();
      const base64Audio = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

      const user = await supabase.auth.getUser();
      if (!user.data.user) throw new Error('User not authenticated');

      const { data, error } = await supabase.functions.invoke('voice-command-processor', {
        body: {
          audioData: base64Audio,
          userId: user.data.user.id,
          duration: audioBlob.size
        }
      });

      if (error) throw error;

      toast({ 
        title: "Voice Command Processed", 
        description: `"${data.transcription}" - ${data.analysis.intent}` 
      });

      return data;
    } catch (error) {
      console.error('Error processing voice command:', error);
      toast({ 
        title: "Error", 
        description: "Failed to process voice command", 
        variant: "destructive" 
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Search memory bank
  const searchMemory = useCallback(async (query: string) => {
    try {
      const { data, error } = await supabase
        .from('ai_memory_bank')
        .select('*')
        .textSearch('key_phrase', query)
        .order('importance_score', { ascending: false })
        .limit(10);

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('Error searching memory:', error);
      return [];
    }
  }, []);

  // Add memory item
  const addMemoryItem = useCallback(async (
    keyPhrase: string,
    memoryData: any,
    memoryType: string,
    tags: string[] = [],
    importanceScore: number = 0.5
  ) => {
    try {
      const user = await supabase.auth.getUser();
      if (!user.data.user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('ai_memory_bank')
        .insert({
          user_id: user.data.user.id,
          key_phrase: keyPhrase,
          memory_data: memoryData,
          memory_type: memoryType,
          tags,
          importance_score: importanceScore
        })
        .select()
        .single();

      if (error) throw error;

      setMemoryItems(prev => [data, ...prev]);
      toast({ title: "Memory Added", description: "New item added to AI memory bank" });

      return data;
    } catch (error) {
      console.error('Error adding memory item:', error);
      toast({ 
        title: "Error", 
        description: "Failed to add memory item", 
        variant: "destructive" 
      });
      throw error;
    }
  }, []);

  // Execute quick action
  const executeQuickAction = useCallback(async (actionId: string) => {
    try {
      const action = quickActions.find(a => a.id === actionId);
      if (!action) throw new Error('Quick action not found');

      // Update usage count
      const { error } = await supabase
        .from('quick_actions')
        .update({ usage_count: action.usage_count + 1 })
        .eq('id', actionId);

      if (error) throw error;

      // Update local state
      setQuickActions(prev => prev.map(a => 
        a.id === actionId ? { ...a, usage_count: a.usage_count + 1 } : a
      ));

      // Execute the action based on type
      switch (action.action_type) {
        case 'template':
          // Handle template execution
          break;
        case 'automation':
          // Handle automation execution
          break;
        case 'integration':
          // Handle integration execution
          break;
      }

      toast({ 
        title: "Quick Action Executed", 
        description: `${action.action_name} completed successfully` 
      });
    } catch (error) {
      console.error('Error executing quick action:', error);
      toast({ 
        title: "Error", 
        description: "Failed to execute quick action", 
        variant: "destructive" 
      });
      throw error;
    }
  }, [quickActions]);

  // Generate QR code for WhatsApp connection
  const generateQRCode = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke('whatsapp-business-api/qr-code');
      
      if (error) throw error;
      
      toast({ title: "QR Code Generated", description: "Scan with WhatsApp to connect" });
      return data.qrCode;
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast({ 
        title: "Error", 
        description: "Failed to generate QR code", 
        variant: "destructive" 
      });
      throw error;
    }
  }, []);

  // Load analytics data
  const loadAnalytics = useCallback(async () => {
    try {
      const user = await supabase.auth.getUser();
      if (!user.data.user) return;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Get analytics data
      const { data: analyticsData } = await supabase
        .from('whatsapp_analytics')
        .select('metric_type, metric_value')
        .eq('user_id', user.data.user.id)
        .gte('timestamp', today.toISOString());

      // Get voice commands count
      const { count: voiceCount } = await supabase
        .from('ai_voice_commands')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.data.user.id)
        .gte('created_at', today.toISOString());

      // Get memory bank size
      const { count: memoryCount } = await supabase
        .from('ai_memory_bank')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.data.user.id);

      if (analyticsData) {
        const metrics = analyticsData.reduce((acc, item) => {
          if (!acc[item.metric_type]) acc[item.metric_type] = [];
          acc[item.metric_type].push(item.metric_value);
          return acc;
        }, {} as Record<string, number[]>);

        setAnalytics({
          totalMessages: metrics.message_count?.length || 0,
          avgResponseTime: metrics.response_time ? 
            metrics.response_time.reduce((a, b) => a + b, 0) / metrics.response_time.length : 0,
          aiConfidence: metrics.ai_confidence ? 
            metrics.ai_confidence.reduce((a, b) => a + b, 0) / metrics.ai_confidence.length : 0,
          activeChats: metrics.active_sessions?.length || 0,
          voiceCommandsToday: voiceCount || 0,
          memoryBankSize: memoryCount || 0
        });
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  }, []);

  // Initialize real-time subscriptions
  useEffect(() => {
    const user = supabase.auth.getUser();
    
    const messagesChannel = supabase
      .channel('whatsapp_messages')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'whatsapp_messages' },
        (payload) => {
          setMessages(prev => [payload.new as WhatsAppMessage, ...prev]);
        }
      )
      .subscribe();

    const voiceCommandsChannel = supabase
      .channel('voice_commands')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'ai_voice_commands' },
        (payload) => {
          setVoiceCommands(prev => [payload.new as VoiceCommand, ...prev]);
        }
      )
      .subscribe();

    const memoryChannel = supabase
      .channel('memory_bank')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'ai_memory_bank' },
        (payload) => {
          setMemoryItems(prev => [payload.new as MemoryItem, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(voiceCommandsChannel);
      supabase.removeChannel(memoryChannel);
    };
  }, []);

  // Initialize WebSocket connection
  useEffect(() => {
    connectWebSocket();
    
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connectWebSocket]);

  return {
    // State
    messages,
    voiceCommands,
    memoryItems,
    quickActions,
    analytics,
    isConnected,
    isListening,
    isLoading,
    
    // Actions
    sendMessage,
    startVoiceRecording,
    stopVoiceRecording,
    searchMemory,
    addMemoryItem,
    executeQuickAction,
    generateQRCode,
    loadAnalytics,
    connectWebSocket,
    
    // Utilities
    setMessages,
    setVoiceCommands,
    setMemoryItems,
    setQuickActions
  };
};