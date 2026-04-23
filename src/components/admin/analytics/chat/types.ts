
export interface ChatAnalyticsProps {
  timeRange?: 'day' | 'week' | 'month' | 'year';
}

export interface AnalyticsData {
  totalSessions: number;
  totalMessages: number;
  aiMessages: number;
  userMessages: number;
  averageResponseTime: number;
  messagesByDay: MessagesByDay[];
  messageTypes: MessageType[];
  popularTopics: PopularTopic[];
}

export interface MessagesByDay {
  date: string;
  ai: number;
  user: number;
}

export interface MessageType {
  name: string;
  value: number;
}

export interface PopularTopic {
  name: string;
  value: number;
}
