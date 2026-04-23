import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Send, 
  Sparkles, 
  Check,
  Loader2,
  MessageSquare,
  Star
} from 'lucide-react';
import { useFeedbackConversation } from '@/hooks/useFeedbackConversation';
import { toast } from 'sonner';

interface QuickReply {
  label: string;
  value: string;
}

const ConversationalFeedbackChat: React.FC = () => {
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const {
    conversationState,
    isLoading,
    sendMessage,
    saveToDatabase,
    reset
  } = useFeedbackConversation();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversationState.conversationHistory]);

  // Send initial greeting when component mounts
  useEffect(() => {
    if (conversationState.conversationHistory.length === 0) {
      const initialGreeting = "Hello! 👋 I'm Modupe. Thank you for taking the time to share your feedback with us. I'm here to have a conversation about your experience with WorkCentral. Let's start - which service or location would you like to provide feedback about?";
      
      setTimeout(() => {
        sendMessage(initialGreeting);
      }, 500);
    }
  }, []);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;
    
    await sendMessage(inputMessage);
    setInputMessage('');
  };

  const handleQuickReply = async (value: string) => {
    if (conversationState.phase === 'summary') {
      if (value.includes('correct') || value.includes('good')) {
        await handleComplete();
        return;
      } else if (value.includes('change') || value.includes('edit')) {
        await sendMessage(value);
        toast.info('Please tell me what you\'d like to change');
        return;
      }
    }
    
    await sendMessage(value);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleComplete = async () => {
    try {
      await saveToDatabase();
      toast.success('🎉 Thank you for your feedback!', {
        description: 'We appreciate you taking the time to share your experience.'
      });
    } catch (error) {
      console.error('Failed to save feedback:', error);
      toast.error('Failed to save feedback. Please try again.', {
        description: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    }
  };

  const getPhaseProgress = () => {
    const phases = ['introduction', 'rating', 'experience_details', 'improvements', 'contact_info', 'summary'];
    return ((phases.indexOf(conversationState.phase) + 1) / phases.length) * 100;
  };

  const getQuickReplies = (): QuickReply[] => {
    switch (conversationState.phase) {
      case 'rating':
        return [
          { label: '⭐ 5 - Excellent', value: '5 stars - Excellent experience' },
          { label: '⭐ 4 - Good', value: '4 stars - Good experience' },
          { label: '⭐ 3 - Average', value: '3 stars - Average experience' },
          { label: '⭐ 2 - Below Average', value: '2 stars - Below average' },
          { label: '⭐ 1 - Poor', value: '1 star - Poor experience' }
        ];
      case 'summary':
        return [
          { label: '✓ Looks Good', value: 'Everything looks correct' },
          { label: '✏️ Edit Details', value: 'I\'d like to change some information' }
        ];
      default:
        return [];
    }
  };

  if (conversationState.phase === 'completed') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-secondary/10 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full"
        >
          <Card className="premium-card p-8 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.5 }}
            >
              <Check className="h-20 w-20 text-green-500 mx-auto mb-6" />
            </motion.div>
            
            <h2 className="heading-2 text-foreground mb-4">
              Thank You for Your Feedback!
            </h2>
            <p className="body-large text-muted-foreground mb-6">
              Your insights help us improve our services and create better experiences for our community.
            </p>

            {conversationState.extractedData.overallRating && conversationState.extractedData.overallRating <= 2 && (
              <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 mb-6">
                <p className="text-sm text-foreground">
                  We're sorry your experience didn't meet expectations. A member of our team will reach out to you within 24 hours to address your concerns.
                </p>
              </div>
            )}

            <div className="flex gap-4 justify-center">
              <Button onClick={reset} variant="outline">
                Submit Another Feedback
              </Button>
              <Button onClick={() => window.location.href = '/'} className="premium-button">
                Back to Home
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-secondary/10">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <div className="inline-flex items-center gap-2 mb-4">
            <MessageSquare className="w-8 h-8 text-primary" />
            <h1 className="heading-3 text-foreground">Feedback Conversation</h1>
          </div>
          
          {/* Progress */}
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Progress</span>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                {conversationState.phase.replace('_', ' ')}
              </Badge>
            </div>
            <Progress value={getPhaseProgress()} className="h-2" />
          </div>

          {/* Enhancement 7: Progress Tracking UI */}
          {conversationState.conversationHistory.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto mt-4"
            >
              <Card className="p-4 bg-muted/50">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    {conversationState.extractedData.serviceType ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-muted-foreground" />
                    )}
                    <span className="text-muted-foreground">
                      Service: {conversationState.extractedData.serviceType?.replace('_', ' ') || '...'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {conversationState.extractedData.locationName ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-muted-foreground" />
                    )}
                    <span className="text-muted-foreground">
                      Location: {conversationState.extractedData.locationName || '...'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {conversationState.extractedData.overallRating ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-muted-foreground" />
                    )}
                    <span className="text-muted-foreground">
                      Rating: {conversationState.extractedData.overallRating ? 
                        `${conversationState.extractedData.overallRating}/5` : '...'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {conversationState.extractedData.positiveAspects?.length ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-muted-foreground" />
                    )}
                    <span className="text-muted-foreground">
                      Highlights: {conversationState.extractedData.positiveAspects?.length || 0}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {conversationState.extractedData.improvements?.length ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-muted-foreground" />
                    )}
                    <span className="text-muted-foreground">
                      Improvements: {conversationState.extractedData.improvements?.length || 0}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {conversationState.extractedData.contactEmail ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-muted-foreground" />
                    )}
                    <span className="text-muted-foreground">
                      Contact: {conversationState.extractedData.contactEmail ? '✓' : '...'}
                    </span>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </motion.div>

        {/* Chat Container */}
        <Card className="premium-card shadow-xl">
          <div className="flex flex-col h-[600px]">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <AnimatePresence mode="popLayout">
                {conversationState.conversationHistory.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground ml-12'
                          : 'bg-muted text-foreground mr-12'
                      }`}
                    >
                      {msg.role === 'assistant' && (
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="w-4 h-4 text-primary" />
                          <span className="text-xs font-medium">Modupe</span>
                        </div>
                      )}
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-muted rounded-2xl px-4 py-3 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    <span className="text-sm text-muted-foreground">Thinking...</span>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies */}
            {getQuickReplies().length > 0 && !isLoading && (
              <div className="px-6 pb-4">
                <div className="flex flex-wrap gap-2">
                  {getQuickReplies().map((reply, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickReply(reply.value)}
                      className="text-sm"
                    >
                      {reply.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="border-t border-border p-4">
              <div className="flex gap-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={isLoading || !inputMessage.trim()}
                  className="premium-button"
                  size="icon"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ConversationalFeedbackChat;
