import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpRight, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardCardProps {
  title: string;
  description?: string;
  value?: string | number;
  icon?: React.ComponentType<any>;
  trend?: {
    value: number;
    label: string;
    direction: 'up' | 'down';
  };
  badge?: {
    text: string;
    variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  };
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  children?: React.ReactNode;
  variant?: 'default' | 'metric' | 'feature';
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  description,
  value,
  icon: Icon,
  trend,
  badge,
  action,
  className,
  children,
  variant = 'default'
}) => {
  return (
    <Card className={cn(
      'premium-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1',
      variant === 'metric' && 'border-l-4 border-l-primary',
      className
    )}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            {Icon && <Icon className="h-4 w-4" />}
            {title}
            {badge && (
              <Badge variant={badge.variant || 'secondary'} className="text-xs">
                {badge.text}
              </Badge>
            )}
          </CardTitle>
          {description && (
            <CardDescription className="text-xs">
              {description}
            </CardDescription>
          )}
        </div>
        {action && (
          <Button
            variant="ghost"
            size="sm"
            onClick={action.onClick}
            className="h-8 px-2 text-xs"
          >
            {action.label}
            <ArrowUpRight className="ml-1 h-3 w-3" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {value && (
          <div className="space-y-2">
            <div className="text-2xl font-bold">{value}</div>
            {trend && (
              <div className="flex items-center text-xs text-muted-foreground">
                {trend.direction === 'up' ? (
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
                )}
                <span className={cn(
                  trend.direction === 'up' ? 'text-green-600' : 'text-red-600'
                )}>
                  {trend.value}%
                </span>
                <span className="ml-1">{trend.label}</span>
              </div>
            )}
          </div>
        )}
        {children}
      </CardContent>
    </Card>
  );
};