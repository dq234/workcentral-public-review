import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Plus, 
  Star, 
  Download,
  BarChart3,
  Calendar,
  Users,
  MessageSquare,
  FileText,
  DollarSign,
  Zap,
  Target,
  Clock,
  TrendingUp,
  Grid3X3
} from 'lucide-react';
import { toast } from 'sonner';

interface WidgetMarketplaceProps {
  isOpen: boolean;
  onClose: () => void;
  onAddWidget: (widget: MarketplaceWidget) => void;
}

interface MarketplaceWidget {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  category: string;
  rating: number;
  downloads: number;
  isPremium: boolean;
  features: string[];
  size: 'small' | 'medium' | 'large';
}

export const WidgetMarketplace: React.FC<WidgetMarketplaceProps> = ({
  isOpen,
  onClose,
  onAddWidget
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const marketplaceWidgets: MarketplaceWidget[] = [
    {
      id: 'analytics-chart',
      name: 'Analytics Chart',
      description: 'Advanced analytics visualization with multiple chart types',
      icon: BarChart3,
      category: 'analytics',
      rating: 4.8,
      downloads: 1245,
      isPremium: false,
      features: ['Real-time data', 'Multiple chart types', 'Export options'],
      size: 'large'
    },
    {
      id: 'calendar-events',
      name: 'Calendar Events',
      description: 'Display upcoming events and meetings from your calendar',
      icon: Calendar,
      category: 'productivity',
      rating: 4.6,
      downloads: 892,
      isPremium: false,
      features: ['Google Calendar sync', 'Event reminders', 'Quick actions'],
      size: 'medium'
    },
    {
      id: 'team-activity',
      name: 'Team Activity Feed',
      description: 'Real-time feed of team activities and updates',
      icon: Users,
      category: 'collaboration',
      rating: 4.7,
      downloads: 1567,
      isPremium: false,
      features: ['Live updates', 'Activity filtering', 'User mentions'],
      size: 'large'
    },
    {
      id: 'quick-notes',
      name: 'Quick Notes',
      description: 'Sticky notes widget for quick thoughts and reminders',
      icon: FileText,
      category: 'productivity',
      rating: 4.5,
      downloads: 2103,
      isPremium: false,
      features: ['Auto-save', 'Color coding', 'Search notes'],
      size: 'small'
    },
    {
      id: 'revenue-tracker',
      name: 'Revenue Tracker Pro',
      description: 'Advanced revenue tracking with forecasting and insights',
      icon: DollarSign,
      category: 'business',
      rating: 4.9,
      downloads: 743,
      isPremium: true,
      features: ['Forecasting', 'Multi-currency', 'Custom metrics'],
      size: 'medium'
    },
    {
      id: 'performance-monitor',
      name: 'Performance Monitor',
      description: 'System performance and uptime monitoring dashboard',
      icon: Zap,
      category: 'analytics',
      rating: 4.4,
      downloads: 634,
      isPremium: true,
      features: ['Real-time monitoring', 'Alerts', 'Historical data'],
      size: 'large'
    },
    {
      id: 'goal-tracker',
      name: 'Goal Tracker',
      description: 'Track personal and team goals with progress visualization',
      icon: Target,
      category: 'productivity',
      rating: 4.6,
      downloads: 1089,
      isPremium: false,
      features: ['Progress tracking', 'Milestone alerts', 'Team goals'],
      size: 'medium'
    },
    {
      id: 'time-tracker',
      name: 'Time Tracker',
      description: 'Track time spent on projects and tasks',
      icon: Clock,
      category: 'productivity',
      rating: 4.3,
      downloads: 876,
      isPremium: false,
      features: ['Project tracking', 'Time reports', 'Billing integration'],
      size: 'small'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Widgets' },
    { id: 'analytics', name: 'Analytics' },
    { id: 'productivity', name: 'Productivity' },
    { id: 'collaboration', name: 'Collaboration' },
    { id: 'business', name: 'Business' }
  ];

  const filteredWidgets = selectedCategory === 'all' 
    ? marketplaceWidgets 
    : marketplaceWidgets.filter(w => w.category === selectedCategory);

  const handleAddWidget = (widget: MarketplaceWidget) => {
    if (widget.isPremium) {
      toast.info('Premium widget requires upgrade', {
        description: 'Upgrade to Pro to access premium widgets'
      });
      return;
    }

    onAddWidget(widget);
    toast.success(`${widget.name} added to your dashboard!`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Grid3X3 className="h-5 w-5" />
            Widget Marketplace
          </DialogTitle>
          <DialogDescription>
            Discover and add new widgets to enhance your dashboard experience
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Category Filter */}
          <div className="flex gap-2 mb-4 flex-wrap">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name}
              </Button>
            ))}
          </div>

          {/* Widgets Grid */}
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
              {filteredWidgets.map((widget) => {
                const IconComponent = widget.icon;
                return (
                  <Card key={widget.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <IconComponent className="h-5 w-5 text-primary" />
                          <CardTitle className="text-sm">{widget.name}</CardTitle>
                        </div>
                        {widget.isPremium && (
                          <Badge variant="secondary" className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                            Pro
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {widget.description}
                      </p>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        {/* Rating and Downloads */}
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span className="font-medium">{widget.rating}</span>
                          </div>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Download className="h-3 w-3" />
                            <span>{widget.downloads.toLocaleString()}</span>
                          </div>
                        </div>

                        {/* Features */}
                        <div>
                          <p className="text-xs font-medium mb-1">Features:</p>
                          <div className="flex flex-wrap gap-1">
                            {widget.features.slice(0, 2).map((feature, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                            {widget.features.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{widget.features.length - 2} more
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Add Button */}
                        <Button 
                          size="sm" 
                          className="w-full"
                          onClick={() => handleAddWidget(widget)}
                          disabled={widget.isPremium}
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          {widget.isPremium ? 'Requires Pro' : 'Add Widget'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              {filteredWidgets.length} widgets available
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onClose}>
                Close
              </Button>
              <Button size="sm" disabled>
                <TrendingUp className="h-3 w-3 mr-1" />
                Request Widget
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};