/**
 * Membership Upgrade Prompt Component
 * Shows contextual upgrade suggestions for repeat visitors
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  X, 
  Sparkles, 
  Check, 
  ArrowRight,
  Users,
  Calendar,
  Gift,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { MembershipUpgradePrompt as UpgradePromptType } from '@/types/community-journey';

interface MembershipUpgradePromptProps {
  prompt: UpgradePromptType;
  onDismiss?: () => void;
}

const MembershipUpgradePrompt: React.FC<MembershipUpgradePromptProps> = ({
  prompt,
  onDismiss,
}) => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(true);
  
  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => onDismiss?.(), 300);
  };
  
  const handleAction = () => {
    navigate(prompt.cta_action);
  };
  
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <Card className="overflow-hidden border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-0">
              <div className="p-4 sm:p-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Sparkles className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{prompt.title}</h3>
                      {prompt.savings_percent && (
                        <Badge variant="default" className="mt-1 bg-green-600">
                          Save {prompt.savings_percent}%
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleDismiss}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                {/* Description */}
                <p className="text-muted-foreground mb-4">
                  {prompt.description}
                </p>
                
                {/* Benefits Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6">
                  {prompt.benefits.map((benefit, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-2 text-sm"
                    >
                      <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <span>{benefit}</span>
                    </motion.div>
                  ))}
                </div>
                
                {/* CTA */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button 
                    onClick={handleAction}
                    className="flex-1 gap-2"
                  >
                    {prompt.cta_text}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={handleDismiss}
                    className="flex-1"
                  >
                    Maybe Later
                  </Button>
                </div>
              </div>
              
              {/* Footer with quick stats */}
              <div className="px-4 sm:px-6 py-3 bg-muted/50 border-t flex items-center justify-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>500+ members</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>Weekly events</span>
                </div>
                <div className="flex items-center gap-1">
                  <Gift className="h-4 w-4" />
                  <span>Partner perks</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MembershipUpgradePrompt;
