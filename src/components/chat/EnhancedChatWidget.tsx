
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Brain, Zap, TrendingUp, Users } from 'lucide-react';
import { useEnhancedChat } from '@/hooks/useEnhancedChat';
import { useConversationContext } from '@/hooks/useConversationContext';
import ChatWidget from './ChatWidget';
import { ServiceRecommendations } from './ServiceRecommendations';
import RecentRecommendations from './RecentRecommendations';

interface EnhancedChatWidgetProps {
  className?: string;
}

const EnhancedChatWidget: React.FC<EnhancedChatWidgetProps> = ({
  className = ''
}) => {
  const [showAnalytics, setShowAnalytics] = useState(false);
  const { context, extractContextFromMessage, getContextualPrompt } = useConversationContext();
  
  const {
    messages,
    isLoading,
    sessionId,
    recommendations,
    isLoadingRecommendations,
    sendMessage,
    acceptRecommendation,
    rejectRecommendation,
    refreshRecommendations
  } = useEnhancedChat();

  // Extract context from new messages
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.message_type === 'user') {
      extractContextFromMessage(lastMessage.content);
    }
  }, [messages, extractContextFromMessage]);

  // Fetch recommendations when context changes or new messages arrive
  useEffect(() => {
    if (sessionId && messages.length > 0) {
      const timeoutId = setTimeout(() => {
        refreshRecommendations();
      }, 1000);
      
      return () => clearTimeout(timeoutId);
    }
  }, [messages, context, sessionId, refreshRecommendations]);

  const handleSendMessage = async (content: string) => {
    // Add contextual information to the message
    const contextualPrompt = getContextualPrompt();
    const enhancedContent = contextualPrompt 
      ? `Context: ${contextualPrompt}\n\nUser Message: ${content}`
      : content;
    
    await sendMessage(enhancedContent);
  };

  const handleAcceptRecommendation = async (recommendationId: string) => {
    const success = await acceptRecommendation(recommendationId);
    if (success && sessionId) {
      await refreshRecommendations();
    }
    return success;
  };

  const handleRejectRecommendation = async (recommendationId: string) => {
    const success = await rejectRecommendation(recommendationId);
    if (success && sessionId) {
      await refreshRecommendations();
    }
    return success;
  };

  const handleRefreshRecommendations = async () => {
    if (sessionId) {
      await refreshRecommendations();
    }
  };

  const getContextSummary = () => {
    const items = [];
    if (context.businessType) items.push(`Business: ${context.businessType}`);
    if (context.industry) items.push(`Industry: ${context.industry}`);
    if (context.location) items.push(`Location: ${context.location}`);
    if (context.serviceInterests) items.push(`Interests: ${context.serviceInterests.slice(0, 2).join(', ')}`);
    return items;
  };

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
      <div className="flex flex-col gap-4">
        {/* Context Summary */}
        {getContextSummary().length > 0 && (
          <Card className="w-80 bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Brain className="h-4 w-4 text-purple-600" />
                AI Context
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-1">
                {getContextSummary().map((item, index) => (
                  <Badge key={index} variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                    {item}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Service Recommendations */}
        {recommendations.length > 0 && (
          <ServiceRecommendations
            recommendations={recommendations}
            isLoading={isLoadingRecommendations}
            onAccept={handleAcceptRecommendation}
            onReject={handleRejectRecommendation}
            onRefresh={handleRefreshRecommendations}
          />
        )}

        {/* Recent Recommendations */}
        {sessionId && (
          <RecentRecommendations sessionId={sessionId} />
        )}

        {/* Analytics Toggle */}
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAnalytics(!showAnalytics)}
            className="bg-white/90 backdrop-blur-sm"
          >
            <TrendingUp className="h-4 w-4 mr-1" />
            {showAnalytics ? 'Hide' : 'Show'} Analytics
          </Button>
        </div>

        {/* Analytics Panel */}
        {showAnalytics && (
          <Card className="w-80 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4 text-green-600" />
                Chat Analytics
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-600">Messages:</span>
                  <span className="font-medium">{messages.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Recommendations:</span>
                  <span className="font-medium">{recommendations.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Context Items:</span>
                  <span className="font-medium">{getContextSummary().length}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Chat Widget */}
        <ChatWidget className={className} />
      </div>
    </div>
  );
};

export default EnhancedChatWidget;
