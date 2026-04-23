
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BarChart2, Building, CreditCard, FileText, Mail, 
  Plus, Users, Zap, Briefcase, Calendar, Database 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  color: string;
}

const QuickActionsPanel: React.FC = () => {
  const navigate = useNavigate();
  
  const quickActions: QuickAction[] = [
    {
      id: 'new-business',
      label: 'New Business',
      icon: <Building className="h-4 w-4" />,
      path: '/business-setup',
      color: 'text-blue-500'
    },
    {
      id: 'payments',
      label: 'Make Payment',
      icon: <CreditCard className="h-4 w-4" />,
      path: '/app/billing',
      color: 'text-green-500'
    },
    {
      id: 'view-mail',
      label: 'View Mail',
      icon: <Mail className="h-4 w-4" />,
      path: '/app/virtual-office-management/mail',
      color: 'text-amber-500'
    },
    {
      id: 'add-tools',
      label: 'Add Tools',
      icon: <Database className="h-4 w-4" />,
      path: '/app/digital-tools',
      color: 'text-purple-500'
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: <BarChart2 className="h-4 w-4" />,
      path: '/app/analytics',
      color: 'text-indigo-500'
    },
    {
      id: 'book-space',
      label: 'Book Space',
      icon: <Briefcase className="h-4 w-4" />,
      path: '/app/physical-office-management/bookings',
      color: 'text-teal-500'
    },
    {
      id: 'schedule',
      label: 'Schedule',
      icon: <Calendar className="h-4 w-4" />,
      path: '/app/calendar',
      color: 'text-rose-500'
    },
    {
      id: 'users',
      label: 'Manage Users',
      icon: <Users className="h-4 w-4" />,
      path: '/app/team',
      color: 'text-cyan-500'
    }
  ];
  
  const handleAction = (path: string) => {
    navigate(path);
  };
  
  return (
    <Card className="border-muted/40 bg-card/60 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center">
          <Zap className="h-4 w-4 mr-2 text-primary" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {quickActions.map(action => (
            <Button 
              key={action.id}
              variant="outline"
              className="h-auto flex-col py-3 border-muted/60 hover:border-primary/30 hover:bg-muted/20 transition-all duration-200"
              onClick={() => handleAction(action.path)}
            >
              <div className={`mb-1 ${action.color}`}>
                {action.icon}
              </div>
              <span className="text-xs font-normal">{action.label}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickActionsPanel;
