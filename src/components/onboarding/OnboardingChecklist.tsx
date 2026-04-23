import React from 'react';
import { cn } from '@/lib/utils';
import { Check, Circle, ChevronRight, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

export interface ChecklistItem {
  id: string;
  label: string;
  description?: string;
  status: 'complete' | 'in_progress' | 'pending';
  actionLabel?: string;
  onAction?: () => void;
  href?: string;
  optional?: boolean;
}

interface OnboardingChecklistProps {
  variant: 'meeting_room' | 'private_office' | 'virtual_office';
  items: ChecklistItem[];
  title?: string;
  compact?: boolean;
  loading?: boolean;
  className?: string;
}

// UX-JOURNEY: meeting_room | private_office | virtual_office
// Added: OnboardingChecklist - drop-off prevention with clear progress tracking

const VARIANT_TITLES: Record<OnboardingChecklistProps['variant'], string> = {
  meeting_room: 'Complete Your Booking',
  private_office: 'Complete Your Application',
  virtual_office: 'Activate Your Subscription'
};

export const OnboardingChecklist: React.FC<OnboardingChecklistProps> = ({
  variant,
  items,
  title,
  compact = false,
  loading = false,
  className
}) => {
  const completedCount = items.filter(item => item.status === 'complete').length;
  const totalCount = items.filter(item => !item.optional).length;
  const progressPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const currentItem = items.find(item => item.status !== 'complete');
  const isComplete = completedCount === totalCount;

  const getStatusIcon = (status: ChecklistItem['status']) => {
    switch (status) {
      case 'complete':
        return <Check className="h-4 w-4 text-green-600" />;
      case 'in_progress':
        return <Loader2 className="h-4 w-4 text-primary animate-spin" />;
      case 'pending':
        return <Circle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  if (loading) {
    return (
      <Card className={cn("animate-pulse", className)}>
        <CardHeader className="pb-2">
          <div className="h-5 w-32 bg-muted rounded" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-10 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (compact) {
    return (
      <div className={cn("p-3 rounded-lg bg-muted/50 border", className)}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">
            {completedCount}/{totalCount} steps complete
          </span>
          <Badge variant={isComplete ? 'default' : 'secondary'} className="text-xs">
            {progressPercentage}%
          </Badge>
        </div>
        <Progress value={progressPercentage} className="h-1.5 mb-2" />
        {currentItem && !isComplete && (
          <Button
            size="sm"
            variant="outline"
            className="w-full text-xs"
            onClick={currentItem.onAction}
            asChild={!!currentItem.href}
          >
            {currentItem.href ? (
              <a href={currentItem.href}>
                {currentItem.actionLabel || 'Continue'}
                <ChevronRight className="h-3 w-3 ml-1" />
              </a>
            ) : (
              <>
                {currentItem.actionLabel || 'Continue'}
                <ChevronRight className="h-3 w-3 ml-1" />
              </>
            )}
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card className={cn(
      isComplete && "border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-900/10",
      className
    )}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">
            {title || VARIANT_TITLES[variant]}
          </CardTitle>
          <Badge variant={isComplete ? 'default' : 'secondary'}>
            {progressPercentage}%
          </Badge>
        </div>
        <Progress value={progressPercentage} className="h-2" />
      </CardHeader>
      <CardContent className="space-y-2">
        {items.map((item, index) => (
          <div
            key={item.id}
            className={cn(
              "flex items-start gap-3 p-3 rounded-lg transition-colors",
              item.status === 'complete' && "bg-green-50 dark:bg-green-900/20",
              item.status === 'in_progress' && "bg-primary/5 border border-primary/20",
              item.status === 'pending' && "bg-muted/30"
            )}
          >
            <div className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center shrink-0",
              item.status === 'complete' && "bg-green-100 dark:bg-green-800",
              item.status === 'in_progress' && "bg-primary/10",
              item.status === 'pending' && "bg-muted"
            )}>
              {getStatusIcon(item.status)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className={cn(
                  "text-sm font-medium",
                  item.status === 'complete' && "text-green-700 dark:text-green-400",
                  item.status === 'pending' && "text-muted-foreground"
                )}>
                  {item.label}
                </p>
                {item.optional && (
                  <Badge variant="outline" className="text-[10px] px-1 py-0">
                    Optional
                  </Badge>
                )}
              </div>
              {item.description && item.status !== 'complete' && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {item.description}
                </p>
              )}
            </div>

            {item.status !== 'complete' && (item.onAction || item.href) && (
              <Button
                size="sm"
                variant={item.status === 'in_progress' ? 'default' : 'ghost'}
                onClick={item.onAction}
                asChild={!!item.href}
                className="shrink-0"
              >
                {item.href ? (
                  <a href={item.href}>
                    {item.actionLabel || 'Start'}
                    <ChevronRight className="h-3 w-3 ml-1" />
                  </a>
                ) : (
                  <>
                    {item.actionLabel || 'Start'}
                    <ChevronRight className="h-3 w-3 ml-1" />
                  </>
                )}
              </Button>
            )}
          </div>
        ))}

        {isComplete && (
          <div className="p-3 text-center">
            <p className="text-sm text-green-700 dark:text-green-400 font-medium">
              ✓ All steps complete!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default OnboardingChecklist;
