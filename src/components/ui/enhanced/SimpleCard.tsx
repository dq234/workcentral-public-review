import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface SimpleCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  animated?: boolean;
}

const SimpleCard: React.FC<SimpleCardProps> = ({ 
  children, 
  className, 
  hover = true,
  animated = true
}) => {
  const cardContent = (
    <Card className={cn(
      "transition-all duration-200 border-border/50",
      hover && "hover:shadow-lg hover:border-border",
      className
    )}>
      <CardContent className="p-0">
        {children}
      </CardContent>
    </Card>
  );

  if (animated) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        whileHover={hover ? { y: -2 } : undefined}
      >
        {cardContent}
      </motion.div>
    );
  }

  return cardContent;
};

export default SimpleCard;