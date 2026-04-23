/**
 * Onboarding Checklist Component
 * Guides new pass buyers through community setup
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle, 
  Circle, 
  Mail, 
  UserCircle, 
  QrCode, 
  Calendar, 
  MessageCircle,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { OnboardingChecklistItem } from '@/types/community-journey';

const iconMap: Record<string, React.ElementType> = {
  Mail,
  UserCircle,
  QrCode,
  Calendar,
  MessageCircle,
};

interface OnboardingChecklistProps {
  items: OnboardingChecklistItem[];
  progress: number;
  onItemClick?: (item: OnboardingChecklistItem) => void;
}

const OnboardingChecklist: React.FC<OnboardingChecklistProps> = ({
  items,
  progress,
  onItemClick,
}) => {
  const navigate = useNavigate();
  
  const handleItemClick = (item: OnboardingChecklistItem) => {
    if (item.action) {
      navigate(item.action);
    }
    onItemClick?.(item);
  };
  
  const sortedItems = [...items].sort((a, b) => a.priority - b.priority);
  const completedCount = items.filter(i => i.completed).length;
  const isComplete = progress === 100;
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Welcome to the Community!</CardTitle>
              <p className="text-sm text-muted-foreground">
                Complete these steps to get started
              </p>
            </div>
          </div>
          <Badge variant={isComplete ? 'default' : 'outline'}>
            {completedCount}/{items.length}
          </Badge>
        </div>
        
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Your progress</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="divide-y">
          {sortedItems.map((item, index) => {
            const Icon = iconMap[item.icon] || Circle;
            
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors ${
                  item.completed ? 'bg-green-50/50 dark:bg-green-950/10' : ''
                } ${item.action ? 'cursor-pointer' : ''}`}
                onClick={() => !item.completed && item.action && handleItemClick(item)}
              >
                <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                  item.completed 
                    ? 'bg-green-100 dark:bg-green-900/30' 
                    : 'bg-muted'
                }`}>
                  {item.completed ? (
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                  ) : (
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className={`font-medium ${item.completed ? 'line-through text-muted-foreground' : ''}`}>
                    {item.label}
                  </p>
                  <p className="text-sm text-muted-foreground truncate">
                    {item.description}
                  </p>
                </div>
                
                {!item.completed && item.action && (
                  <Button size="sm" variant="ghost">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
              </motion.div>
            );
          })}
        </div>
        
        {isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-green-50 dark:bg-green-950/20 border-t"
          >
            <div className="flex items-center gap-3 text-green-700 dark:text-green-400">
              <CheckCircle className="h-5 w-5" />
              <div>
                <p className="font-medium">You're all set!</p>
                <p className="text-sm opacity-80">
                  Welcome to the community. Start exploring!
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
};

export default OnboardingChecklist;
