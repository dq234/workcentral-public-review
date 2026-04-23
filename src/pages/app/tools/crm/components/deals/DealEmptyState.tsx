
import React from 'react';
import { Button } from "@/components/ui/button";
import { Plus, DollarSign } from "lucide-react";
import { cn } from '@/lib/utils';

interface DealEmptyStateProps {
  onAddDeal: () => void;
}

const DealEmptyState: React.FC<DealEmptyStateProps> = ({ onAddDeal }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 animate-pulse">
        <DollarSign className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
      </div>
      
      <h3 className="text-xl font-medium mb-2">No deals yet</h3>
      <p className="text-muted-foreground max-w-md mb-6">
        Start tracking your sales opportunities by creating your first deal.
      </p>
      
      <Button 
        onClick={onAddDeal}
        className={cn(
          "transition-all duration-300 hover:shadow-md",
          "flex items-center gap-2"
        )}
      >
        <Plus className="h-4 w-4" /> 
        Add Your First Deal
      </Button>
    </div>
  );
};

export default DealEmptyState;
