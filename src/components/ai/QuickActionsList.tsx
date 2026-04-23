import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Plus,
  Check,
  X,
  Clock,
  MessageCircle,
  Calendar,
  Phone,
  Mail,
  FileText,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  category: string;
  estimatedTime: string;
  isActive: boolean;
}

const QuickActionsList: React.FC = () => {
  const [actions, setActions] = useState<QuickAction[]>([
    {
      id: '1',
      title: 'Send Daily Report',
      description: 'Auto-generate and send daily status report',
      icon: FileText,
      category: 'communication',
      estimatedTime: '5 min',
      isActive: true
    },
    {
      id: '2',
      title: 'Schedule Follow-up',
      description: 'Schedule follow-up meetings after calls',
      icon: Calendar,
      category: 'scheduling',
      estimatedTime: '2 min',
      isActive: true
    },
    {
      id: '3',
      title: 'Check-in Reminder',
      description: 'Send team check-in reminders',
      icon: Clock,
      category: 'management',
      estimatedTime: '1 min',
      isActive: false
    },
    {
      id: '4',
      title: 'Client Response',
      description: 'Quick client inquiry responses',
      icon: MessageCircle,
      category: 'communication',
      estimatedTime: '3 min',
      isActive: true
    },
    {
      id: '5',
      title: 'Meeting Prep',
      description: 'Auto-prepare meeting agendas',
      icon: FileText,
      category: 'productivity',
      estimatedTime: '10 min',
      isActive: false
    },
    {
      id: '6',
      title: 'Email Templates',
      description: 'Smart email template suggestions',
      icon: Mail,
      category: 'communication',
      estimatedTime: '2 min',
      isActive: true
    }
  ]);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', 'communication', 'scheduling', 'management', 'productivity'];

  const filteredActions = actions.filter(action => 
    selectedCategory === 'all' || action.category === selectedCategory
  );

  const toggleAction = (id: string) => {
    setActions(prev => 
      prev.map(action => 
        action.id === id 
          ? { ...action, isActive: !action.isActive }
          : action
      )
    );
    
    const action = actions.find(a => a.id === id);
    if (action) {
      toast.success(
        action.isActive ? "Action disabled" : "Action enabled",
        {
          description: action.title
        }
      );
    }
  };

  const executeAction = (action: QuickAction) => {
    toast.success("Action executed", {
      description: `${action.title} completed successfully`
    });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'communication': return MessageCircle;
      case 'scheduling': return Calendar;
      case 'management': return Clock;
      case 'productivity': return FileText;
      default: return Zap;
    }
  };

  const activeActions = actions.filter(a => a.isActive);
  const totalTimeSaved = activeActions.reduce((total, action) => {
    const minutes = parseInt(action.estimatedTime);
    return total + (isNaN(minutes) ? 0 : minutes);
  }, 0);

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {activeActions.length} active actions
        </span>
        <Badge variant="secondary" className="text-xs">
          ~{totalTimeSaved} min saved daily
        </Badge>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {categories.map(category => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category)}
            className="text-xs"
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </Button>
        ))}
      </div>

      {/* Actions List */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {filteredActions.map(action => {
          const ActionIcon = action.icon;
          const CategoryIcon = getCategoryIcon(action.category);
          
          return (
            <Card key={action.id} className={`p-3 hover-card ${action.isActive ? 'border-primary/20 bg-primary/5' : 'border-muted'}`}>
              <CardContent className="p-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`p-2 rounded-lg ${action.isActive ? 'bg-primary/10' : 'bg-muted'}`}>
                      <ActionIcon className={`h-4 w-4 ${action.isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-sm">{action.title}</h4>
                        <Badge variant="outline" className="text-xs">
                          <CategoryIcon className="h-3 w-3 mr-1" />
                          {action.category}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {action.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {action.estimatedTime}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {action.isActive && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => executeAction(action)}
                        className="text-xs"
                      >
                        <Zap className="h-3 w-3 mr-1" />
                        Run
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleAction(action.id)}
                      className={action.isActive ? 'text-green-600' : 'text-muted-foreground'}
                    >
                      {action.isActive ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <X className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add Custom Action */}
      <Card className="border-dashed border-2 border-muted hover:border-primary/50 transition-colors">
        <CardContent className="p-4 text-center">
          <Button variant="ghost" className="text-muted-foreground hover:text-primary">
            <Plus className="h-4 w-4 mr-2" />
            Create Custom Action
          </Button>
          <p className="text-xs text-muted-foreground mt-1">
            Add your own time-saving automations
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default QuickActionsList;