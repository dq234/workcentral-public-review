import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, FileText, Zap, Clock } from 'lucide-react';

interface FeedbackMethodSelectorProps {
  onSelectMethod: (method: 'form' | 'chat') => void;
  recommendChat?: boolean;
  reason?: string;
}

const FeedbackMethodSelector: React.FC<FeedbackMethodSelectorProps> = ({
  onSelectMethod,
  recommendChat = false,
  reason
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-secondary/10 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full"
      >
        <div className="text-center mb-8">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="heading-2 text-foreground mb-3"
          >
            How would you like to share your feedback?
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="body-large text-muted-foreground"
          >
            Choose the option that works best for you
          </motion.p>
        </div>

        {recommendChat && reason && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-xl"
          >
            <p className="text-sm text-center text-foreground">
              💡 <strong>Recommended:</strong> {reason}
            </p>
          </motion.div>
        )}

        <div className="flex justify-center">
          {/* Chat Option */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="w-full max-w-md"
          >
            <Card className={`premium-card h-full hover:shadow-xl transition-shadow cursor-pointer border-2 ${
              recommendChat ? 'border-primary/40 shadow-lg' : 'border-transparent hover:border-primary/20'
            }`}>
              <CardContent className="p-6 flex flex-col h-full">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 flex items-center justify-center mb-4">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>

                {recommendChat && (
                  <Badge className="mb-3 w-fit bg-primary/10 text-primary border-primary/20">
                    Recommended
                  </Badge>
                )}

                <h3 className="heading-4 text-foreground mb-2">Chat With Us</h3>
                <p className="body-small text-muted-foreground mb-4 flex-grow">
                  Have a detailed conversation about your experience with our AI assistant
                </p>

                {reason && (
                  <p className="body-small text-primary/80 mb-4 italic">
                    {reason}
                  </p>
                )}

                <div className="space-y-2 mb-6">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>3-5 minutes</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MessageSquare className="w-4 h-4 text-primary" />
                    <span>Natural conversation</span>
                  </div>
                </div>

                <Button
                  onClick={() => onSelectMethod('chat')}
                  className="w-full premium-button"
                  size="lg"
                >
                  Start Chat
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center text-sm text-muted-foreground mt-6"
        >
          Your feedback helps us improve our services and create better experiences for everyone
        </motion.p>
      </motion.div>
    </div>
  );
};

export default FeedbackMethodSelector;
