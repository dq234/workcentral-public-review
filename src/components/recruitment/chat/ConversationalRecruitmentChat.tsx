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
  X,
  Loader2,
  Calendar,
  Download
} from 'lucide-react';
import { useRecruitmentConversation } from '@/hooks/useRecruitmentConversation';
import { toast } from 'sonner';
import VoiceInput from '@/components/chat/VoiceInput';

interface QuickReply {
  label: string;
  value: string;
}

const ConversationalRecruitmentChat: React.FC = () => {
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const {
    conversationState,
    isLoading,
    sendMessage,
    saveToDatabase,
    reset
  } = useRecruitmentConversation();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversationState.conversationHistory]);

  // Send initial greeting when component mounts
  useEffect(() => {
    if (conversationState.conversationHistory.length === 0) {
      const initialGreeting = "Hello! 👋 I'm here to help you find the perfect candidate for your role. Let's have a quick conversation about what you're looking for. To get started, what's your company name?";
      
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
    // Handle summary phase responses specially
    if (conversationState.phase === 'summary') {
      if (value.includes('looks correct') || value.includes('Looks Good')) {
        // Immediate save when user confirms everything is correct
        await handleComplete();
        return;
      } else if (value.includes('change some information') || value.includes('Edit Details')) {
        // Allow user to make edits
        await sendMessage(value);
        toast.info('Please tell me what you\'d like to change');
        return;
      } else if (value.includes('Schedule a call') || value.includes('Book a Call')) {
        // Save first, then handle booking
        await handleComplete();
        toast.info('Survey saved! Booking feature is being developed...');
        return;
      }
    }
    
    // Normal flow for other phases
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
      toast.success('🎉 Survey Completed!', {
        description: 'We\'ll review your requirements and get back to you soon.'
      });
    } catch (error) {
      // Error already handled in saveToDatabase
    }
  };

  const getQuickReplies = (): QuickReply[] => {
    const { phase, extractedData } = conversationState;

    // Generate contextual quick replies based on current phase
    switch (phase) {
      case 'introduction':
        if (!extractedData.companySize) {
          return [
            { label: '1-10', value: '1-10 employees' },
            { label: '11-50', value: '11-50 employees' },
            { label: '51-200', value: '51-200 employees' },
            { label: '201-500', value: '201-500 employees' },
            { label: '500+', value: 'More than 500 employees' }
          ];
        }
        break;
      
      case 'role_discovery':
        if (!extractedData.seniority) {
          return [
            { label: 'Entry Level', value: 'Entry level' },
            { label: 'Mid-Level', value: 'Mid-level' },
            { label: 'Senior', value: 'Senior level' },
            { label: 'Manager', value: 'Manager level' },
            { label: 'Director', value: 'Director level' }
          ];
        }
        if (!extractedData.remotePolicy) {
          return [
            { label: 'On-site', value: 'On-site only' },
            { label: 'Hybrid', value: 'Hybrid work' },
            { label: 'Remote', value: 'Fully remote' },
            { label: 'Flexible', value: 'Flexible arrangement' }
          ];
        }
        break;

      case 'skills_requirements':
        if (!extractedData.experienceYears) {
          return [
            { label: '0-2 years', value: '0-2 years of experience' },
            { label: '3-5 years', value: '3-5 years of experience' },
            { label: '5-8 years', value: '5-8 years of experience' },
            { label: '8+ years', value: '8 or more years of experience' }
          ];
        }
        break;

      case 'compensation':
        if (!extractedData.currency) {
          return [
            { label: '₦ NGN', value: 'Nigerian Naira (NGN)' },
            { label: '$ USD', value: 'US Dollars (USD)' },
            { label: '£ GBP', value: 'British Pounds (GBP)' },
            { label: '€ EUR', value: 'Euros (EUR)' }
          ];
        }
        break;

      case 'hiring_process':
        if (!extractedData.urgency) {
          return [
            { label: '🔥 Urgent (1-2 weeks)', value: 'Very urgent, within 1-2 weeks' },
            { label: '⚡ Soon (3-4 weeks)', value: 'Soon, within 3-4 weeks' },
            { label: '📅 Standard (1-2 months)', value: 'Standard timeline, 1-2 months' },
            { label: '🎯 Flexible', value: 'Flexible timeline' }
          ];
        }
        break;

      case 'summary':
        return [
          { label: '✅ Looks Good!', value: 'Yes, everything looks correct' },
          { label: '✏️ Edit Details', value: 'I want to change some information' },
          { label: '📅 Book a Call', value: 'Schedule a call with your team' }
        ];
    }

    return [];
  };

  const getPhaseEmoji = (phase: string) => {
    const emojis: Record<string, string> = {
      introduction: '👋',
      role_discovery: '🎯',
      skills_requirements: '💡',
      compensation: '💰',
      hiring_process: '⏱️',
      culture_fit: '🏢',
      challenges_goals: '🎪',
      summary: '✅'
    };
    return emojis[phase] || '💬';
  };

  const quickReplies = getQuickReplies();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">AI Recruitment Assistant</h1>
                <p className="text-sm text-muted-foreground">
                  {getPhaseEmoji(conversationState.phase)} {conversationState.phase.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </p>
              </div>
            </div>
            
            {conversationState.completionPercentage > 0 && (
              <Badge variant="secondary" className="text-sm">
                {conversationState.completionPercentage}% Complete
              </Badge>
            )}
          </div>

          {/* Progress Bar */}
          {conversationState.completionPercentage > 0 && (
            <Progress value={conversationState.completionPercentage} className="h-2" />
          )}
        </motion.div>

        {/* Chat Container */}
        <Card className="mb-4 bg-card/50 backdrop-blur">
          <div className="h-[500px] overflow-y-auto p-6 space-y-4">
            <AnimatePresence>
              {conversationState.conversationHistory.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <p className="text-xs mt-1 opacity-70">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-muted rounded-2xl px-4 py-3">
                  <div className="flex gap-1">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: 0 }}
                      className="h-2 w-2 rounded-full bg-foreground/40"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: 0.2 }}
                      className="h-2 w-2 rounded-full bg-foreground/40"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: 0.4 }}
                      className="h-2 w-2 rounded-full bg-foreground/40"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          {quickReplies.length > 0 && !isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="px-6 pb-4 flex flex-wrap gap-2"
            >
              {quickReplies.map((reply, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickReply(reply.value)}
                  className="rounded-full"
                >
                  {reply.label}
                </Button>
              ))}
            </motion.div>
          )}

          {/* Input Area */}
          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message or use voice..."
                disabled={isLoading || conversationState.isComplete}
                className="flex-1"
              />
              
              {/* Voice Input Button */}
              <VoiceInput
                onTranscription={(text) => {
                  setInputMessage(text);
                  toast.success('Voice transcribed! Click send or edit the message.');
                }}
                disabled={isLoading || conversationState.isComplete}
              />
              
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !inputMessage.trim() || conversationState.isComplete}
                size="icon"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Summary Actions */}
        {conversationState.phase === 'summary' && conversationState.isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3"
          >
            <Button
              onClick={handleComplete}
              className="flex-1"
              size="lg"
            >
              <Check className="mr-2 h-5 w-5" />
              Complete & Submit
            </Button>
            <Button
              onClick={reset}
              variant="outline"
              size="lg"
            >
              <X className="mr-2 h-5 w-5" />
              Start Over
            </Button>
          </motion.div>
        )}

        {/* Missing Fields Indicator */}
        {conversationState.missingFields.length > 0 && conversationState.completionPercentage > 50 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-4 bg-muted rounded-lg"
          >
            <p className="text-sm font-medium mb-2">Still needed:</p>
            <div className="flex flex-wrap gap-2">
              {conversationState.missingFields.slice(0, 5).map((field, index) => (
                <Badge key={index} variant="secondary">
                  {field}
                </Badge>
              ))}
              {conversationState.missingFields.length > 5 && (
                <Badge variant="secondary">
                  +{conversationState.missingFields.length - 5} more
                </Badge>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ConversationalRecruitmentChat;
