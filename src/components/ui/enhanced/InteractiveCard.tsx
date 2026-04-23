import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  MoreHorizontal, 
  Star, 
  BookmarkPlus, 
  Share2, 
  TrendingUp,
  Eye,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface InteractiveCardProps {
  title: string;
  description?: string;
  status?: 'default' | 'warning' | 'success' | 'destructive';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  tags?: string[];
  metrics?: {
    views?: number;
    engagement?: number;
    trend?: 'up' | 'down' | 'stable';
  };
  actions?: {
    favorite?: boolean;
    bookmarked?: boolean;
    shareable?: boolean;
  };
  expandable?: boolean;
  expandedContent?: React.ReactNode;
  onClick?: () => void;
  onFavorite?: () => void;
  onBookmark?: () => void;
  onShare?: () => void;
  className?: string;
  children?: React.ReactNode;
}

const InteractiveCard: React.FC<InteractiveCardProps> = ({
  title,
  description,
  status = 'default',
  priority = 'medium',
  tags = [],
  metrics,
  actions = {},
  expandable = false,
  expandedContent,
  onClick,
  onFavorite,
  onBookmark,
  onShare,
  className,
  children
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const priorityColors = {
    low: 'text-muted-foreground border-muted',
    medium: 'text-primary border-primary/30',
    high: 'text-orange-600 border-orange-300',
    urgent: 'text-destructive border-destructive/30'
  };

  const statusVariants = {
    default: 'bg-background border-border',
    warning: 'bg-warning/5 border-warning/20',
    success: 'bg-primary/5 border-primary/20',
    destructive: 'bg-destructive/5 border-destructive/20'
  };

  const cardVariants = {
    rest: {
      scale: 1,
      boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
      transition: { type: 'spring', stiffness: 400, damping: 25 }
    },
    hover: {
      scale: 1.02,
      boxShadow: '0 10px 25px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
      transition: { type: 'spring', stiffness: 400, damping: 25 }
    },
    tap: {
      scale: 0.98,
      transition: { type: 'spring', stiffness: 400, damping: 25 }
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't trigger card click if clicking on action buttons
    if ((e.target as HTMLElement).closest('[data-action-button]')) {
      return;
    }
    
    if (expandable) {
      setIsExpanded(!isExpanded);
    }
    onClick?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCardClick(e as any);
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="rest"
      whileHover="hover"
      whileTap="tap"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={cn('relative overflow-hidden', className)}
    >
      <Card 
        className={cn(
          'cursor-pointer transition-colors duration-200',
          statusVariants[status],
          priorityColors[priority],
          'focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2'
        )}
        tabIndex={0}
        role="button"
        aria-expanded={expandable ? isExpanded : undefined}
        onClick={handleCardClick}
        onKeyDown={handleKeyDown}
      >
        <CardHeader className="relative">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <CardTitle className="text-lg font-semibold truncate">
                  {title}
                </CardTitle>
                {expandable && (
                  <motion.div
                    animate={{ rotate: isExpanded ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </motion.div>
                )}
              </div>
              
              {description && (
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {description}
                </p>
              )}

              {/* Tags */}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {tags.slice(0, 3).map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {tags.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{tags.length - 3}
                    </Badge>
                  )}
                </div>
              )}

              {/* Metrics */}
              {metrics && (
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  {metrics.views && (
                    <div className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      <span>{metrics.views.toLocaleString()}</span>
                    </div>
                  )}
                  {metrics.engagement && (
                    <div className="flex items-center gap-1">
                      <TrendingUp className={cn(
                        'h-3 w-3',
                        metrics.trend === 'up' && 'text-green-500',
                        metrics.trend === 'down' && 'text-red-500'
                      )} />
                      <span>{metrics.engagement}%</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <AnimatePresence>
              {(isHovered || actions.favorite || actions.bookmarked) && (
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex items-center gap-1 ml-2"
                  data-action-button
                >
                  {actions.shareable && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        onShare?.();
                      }}
                      aria-label="Share"
                    >
                      <Share2 className="h-3 w-3" />
                    </Button>
                  )}
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      'h-8 w-8 p-0',
                      actions.bookmarked && 'text-primary'
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                      onBookmark?.();
                    }}
                    aria-label={actions.bookmarked ? 'Remove bookmark' : 'Add bookmark'}
                  >
                    <BookmarkPlus className="h-3 w-3" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      'h-8 w-8 p-0',
                      actions.favorite && 'text-yellow-500'
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                      onFavorite?.();
                    }}
                    aria-label={actions.favorite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star className={cn(
                      'h-3 w-3',
                      actions.favorite && 'fill-current'
                    )} />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CardHeader>

        {children && (
          <CardContent className="pt-0">
            {children}
          </CardContent>
        )}

        {/* Expandable Content */}
        <AnimatePresence>
          {expandable && isExpanded && expandedContent && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <CardContent className="pt-0 border-t">
                {expandedContent}
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Priority Indicator */}
        {priority !== 'medium' && (
          <div 
            className={cn(
              'absolute top-0 left-0 w-1 h-full',
              priority === 'low' && 'bg-muted',
              priority === 'high' && 'bg-orange-500',
              priority === 'urgent' && 'bg-destructive'
            )}
          />
        )}
      </Card>
    </motion.div>
  );
};

export default InteractiveCard;