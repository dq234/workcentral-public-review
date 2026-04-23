
import React from 'react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

interface QuickActionCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonText: string;
  onClick: () => void;
  delay?: number;
}

const QuickActionCard = ({
  icon,
  title,
  description,
  buttonText,
  onClick,
  delay = 0
}: QuickActionCardProps) => {
  return (
    <Card 
      className="p-6 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg dark:bg-gray-800 dark:border-gray-700 animate-fade-in" 
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <div className="text-primary dark:text-primary">{icon}</div>
          <h3 className="font-medium dark:text-white">{title}</h3>
        </div>
        <p className="text-sm text-muted-foreground dark:text-gray-400">{description}</p>
        <Button 
          variant="outline" 
          className="w-full transition-colors duration-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 dark:border-gray-600"
          onClick={onClick}
        >
          {buttonText}
          <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Button>
      </div>
    </Card>
  );
};

export default QuickActionCard;
