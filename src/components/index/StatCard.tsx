
import React from 'react';
import { Card } from "@/components/ui/card";

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: string;
  delay?: number;
}

const StatCard = ({ icon, label, value, trend, delay = 0 }: StatCardProps) => {
  return (
    <Card className="p-6 transition-all duration-300 hover:shadow-md dark:bg-gray-800 dark:border-gray-700 animate-fade-in" 
      style={{ animationDelay: `${delay}ms` }}>
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <div className="text-primary dark:text-primary">{icon}</div>
          <span className="text-sm font-medium text-muted-foreground dark:text-gray-400">{label}</span>
        </div>
        <div className="flex items-baseline justify-between">
          <h3 className="text-2xl font-semibold dark:text-white">{value}</h3>
          <span className="text-xs text-muted-foreground dark:text-gray-400">{trend}</span>
        </div>
      </div>
    </Card>
  );
};

export default StatCard;
