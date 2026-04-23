
import { supabase } from '@/integrations/supabase/client';

// Group messages by day for chart
export const groupMessagesByDay = (messages: any[]) => {
  const grouped = messages.reduce((acc, message) => {
    const date = new Date(message.created_at).toLocaleDateString();
    const type = message.message_type;
    
    if (!acc[date]) {
      acc[date] = { date, ai: 0, user: 0 };
    }
    
    acc[date][type] += 1;
    return acc;
  }, {});
  
  return Object.values(grouped);
};

// Helper function to calculate average response time
export const calculateAverageResponseTime = (messages: any[]) => {
  let totalResponseTime = 0;
  let responseCount = 0;
  
  // Sort messages by time
  const sortedMessages = [...messages].sort((a, b) => 
    new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
  
  // Group messages by session
  const sessionMessages = sortedMessages.reduce((acc, message) => {
    if (!acc[message.session_id]) {
      acc[message.session_id] = [];
    }
    acc[message.session_id].push(message);
    return acc;
  }, {});
  
  // Calculate response times for each session
  Object.values(sessionMessages).forEach((sessionMsgs: any) => {
    for (let i = 1; i < sessionMsgs.length; i++) {
      const prevMsg = sessionMsgs[i-1];
      const currMsg = sessionMsgs[i];
      
      // If previous is user and current is AI, calculate response time
      if (prevMsg.message_type === 'user' && currMsg.message_type === 'ai') {
        const prevTime = new Date(prevMsg.created_at).getTime();
        const currTime = new Date(currMsg.created_at).getTime();
        const responseTime = (currTime - prevTime) / 1000; // in seconds
        
        totalResponseTime += responseTime;
        responseCount++;
      }
    }
  });
  
  return responseCount > 0 ? Math.round(totalResponseTime / responseCount) : 0;
};

// Simple topic extraction based on keywords
export const extractTopics = (messages: any[]) => {
  const keywords: Record<string, number> = {};
  const commonWords = new Set(['the', 'and', 'i', 'to', 'a', 'is', 'in', 'it', 'you', 'that', 'was', 'for', 'on', 'are', 'with', 'as', 'have', 'be', 'at', 'this', 'of']);
  
  messages.forEach(msg => {
    if (!msg.content) return;
    
    const words = msg.content.toLowerCase().split(/\W+/).filter(word => 
      word.length > 3 && !commonWords.has(word)
    );
    
    words.forEach(word => {
      keywords[word] = (keywords[word] || 0) + 1;
    });
  });
  
  return Object.entries(keywords)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([topic, count]) => ({ name: topic, value: count }));
};

// Fetch chat analytics data
export const fetchChatAnalytics = async (timeRange: 'day' | 'week' | 'month' | 'year') => {
  // Get time range filter
  let timeFilter = new Date();
  switch (timeRange) {
    case 'day':
      timeFilter.setDate(timeFilter.getDate() - 1);
      break;
    case 'week':
      timeFilter.setDate(timeFilter.getDate() - 7);
      break;
    case 'month':
      timeFilter.setMonth(timeFilter.getMonth() - 1);
      break;
    case 'year':
      timeFilter.setFullYear(timeFilter.getFullYear() - 1);
      break;
  }

  try {
    // Fetch chat sessions
    const { data: sessionsData, error: sessionsError } = await supabase
      .from('chat_sessions')
      .select('id, created_at, is_closed')
      .gte('created_at', timeFilter.toISOString());

    if (sessionsError) throw sessionsError;

    // Fetch messages
    const { data: messagesData, error: messagesError } = await supabase
      .from('chat_messages')
      .select('id, session_id, message_type, content, created_at')
      .gte('created_at', timeFilter.toISOString());

    if (messagesError) throw messagesError;

    // Process data
    const aiMessages = messagesData?.filter(msg => msg.message_type === 'ai') || [];
    const userMessages = messagesData?.filter(msg => msg.message_type === 'user') || [];
    
    // Calculate metrics
    const totalSessions = sessionsData?.length || 0;
    const totalMessages = messagesData?.length || 0;

    // Group messages by day for chart
    const messagesByDay = groupMessagesByDay(messagesData || []);
    
    // Message types distribution
    const messageTypes = [
      { name: 'AI Messages', value: aiMessages.length },
      { name: 'User Messages', value: userMessages.length },
    ];

    // Simple topic extraction (based on message keywords)
    const popularTopics = extractTopics(messagesData || []);

    return {
      totalSessions,
      totalMessages,
      aiMessages: aiMessages.length,
      userMessages: userMessages.length,
      averageResponseTime: calculateAverageResponseTime(messagesData || []),
      messagesByDay,
      messageTypes,
      popularTopics,
    };
  } catch (err: any) {
    throw err;
  }
};
