
import React from 'react';
import { 
  Card, 
  CardContent, 
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LucideIcon, ChevronRight } from "lucide-react";
import { cn } from '@/lib/utils';

interface EnhancedServiceCardProps {
  title: string;
  count: number;
  description: string;
  icon: LucideIcon;
  tabKey: string;
  onViewDetails: (tab: string) => void;
  variant?: 'default' | 'primary' | 'secondary';
}

const EnhancedServiceCard: React.FC<EnhancedServiceCardProps> = ({
  title,
  count,
  description,
  icon: Icon,
  tabKey,
  onViewDetails,
  variant = 'default'
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return "bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20";
      case 'secondary':
        return "bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20";
      default:
        return "bg-gradient-to-br from-card to-muted/30";
    }
  };

  const getIconClasses = () => {
    switch (variant) {
      case 'primary':
        return "text-primary";
      case 'secondary':
        return "text-secondary";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <Card 
      className={cn(
        "overflow-hidden transition-all duration-300 hover:shadow-md hover:translate-y-[-2px]",
        getVariantClasses()
      )}
    >
      <CardContent className="pt-6 pb-2">
        <div className="flex items-start mb-4">
          <div className={cn(
            "rounded-full p-2.5 mr-3 bg-background/80",
            variant === 'primary' ? "text-primary" : variant === 'secondary' ? "text-secondary" : "text-muted-foreground"
          )}>
            <Icon className={cn("h-5 w-5", getIconClasses())} />
          </div>
          <div>
            <h3 className="font-medium">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="text-3xl font-bold">{count}</div>
      </CardContent>
      <CardFooter className="pb-4">
        <Button 
          variant="ghost" 
          size="sm"
          className="w-full justify-between px-3 py-1 text-sm hover:bg-background/70"
          onClick={() => onViewDetails(tabKey)}
        >
          View details <ChevronRight className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default EnhancedServiceCard;
