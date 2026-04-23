
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export const useToolsSubscription = () => {
  const { toast } = useToast();
  const [activeCategory, setActiveCategory] = useState('all');

  const handleSubscription = (toolName: string) => {
    toast({
      title: "Subscription Updated",
      description: `Your subscription to ${toolName} has been updated.`,
    });
  };

  const cancelSubscription = (toolName: string) => {
    toast({
      title: "Subscription Cancelled",
      description: `Your subscription to ${toolName} has been cancelled.`,
    });
  };

  const handleSubscribe = (toolName: string) => {
    handleSubscription(toolName);
  };

  return {
    activeCategory,
    setActiveCategory,
    handleSubscription,
    cancelSubscription,
    handleSubscribe,
  };
};

export default useToolsSubscription;
