
import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useSubscription } from '@/hooks/useSubscription';
import { useLocation } from 'react-router-dom';
import { checkUserPermission } from '@/pages/auth/services/passwordResetService';
import { 
  Bot, 
  X, 
  Maximize2, 
  Minimize2,
  MessageSquareText,
  Sparkles,
  Building2,
  Users,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const ToolsLayout: React.FC = () => {
  const { user } = useAuth();
  const { activeWorkspace, workspaceMembers } = useWorkspace();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [isPanelMaximized, setIsPanelMaximized] = useState(false);

  React.useEffect(() => {
    const checkAdminStatus = async () => {
      if (user) {
        try {
          const hasAdminPermission = await checkUserPermission(user.id);
          setIsAdmin(hasAdminPermission);
        } catch (error) {
          console.error("Error checking admin status:", error);
          setIsAdmin(false);
        }
      }
    };

    checkAdminStatus();
  }, [user]);
  
  const toggleAIPanel = () => {
    setShowAIPanel(!showAIPanel);
    if (!showAIPanel) {
      toast.info("AI Assistant activated", {
        description: "Ask questions about your tools or get recommendations",
      });
    }
  };

  const togglePanelSize = () => {
    setIsPanelMaximized(!isPanelMaximized);
  };
  
  // Get current tool name for breadcrumb
  const getCurrentToolName = () => {
    const toolPath = location.pathname.replace('/app/tools/', '');
    const toolMapping: Record<string, string> = {
      'crm': 'Customer Relationship Management',
      'project-management': 'Project Management',
      'marketing': 'Marketing Tools',
      'analytics': 'Advanced Analytics',
      'hr': 'Human Resources',
      'accounting': 'Accounting & Finance',
      'salesforce': 'Sales Force',
      'email': 'Email Management',
      'website': 'Website Builder',
      'attendance': 'Attendance Tracking',
      'business-operations': 'Business Operations'
    };
    return toolMapping[toolPath] || 'Digital Tools';
  };

  const assessmentTools = [
    {
      title: 'Business Formation Assessment',
      description: 'AI-powered business structure recommendations',
      path: '/tools/business-formation',
      icon: Building2
    },
    {
      title: 'Training Needs Analysis',
      description: 'Skills gap analysis and learning pathways',
      path: '/tools/training',
      icon: Users
    },
    {
      title: 'Business Analytics Assessment',
      description: 'Data-driven insights and optimization',
      path: '/tools/analytics',
      icon: Settings
    },
    {
      title: 'Operations Assessment',
      description: 'Process optimization analysis',
      path: '/tools/operations',
      icon: Settings
    },
    {
      title: 'Social Media Audit',
      description: 'Social media strategy recommendations',
      path: '/tools/social-media',
      icon: MessageSquareText
    }
  ];

  return (
    <div className="flex-1 space-y-6 animate-fade-in">
      {/* Workspace Context Bar */}
      {activeWorkspace && (
        <div className="p-4 bg-muted/30 rounded-lg border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">{activeWorkspace.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {activeWorkspace.description || 'No description provided'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>{workspaceMembers?.length || 0} member{workspaceMembers?.length !== 1 ? 's' : ''}</span>
              </div>
              <Badge variant="secondary" className="capitalize">
                {activeWorkspace.status}
              </Badge>
              <Button variant="ghost" size="sm" className="gap-2">
                <Settings className="h-4 w-4" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      )}
      
      <div className="flex justify-between items-start gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            <span className="text-gradient-primary">{getCurrentToolName()}</span>
          </h1>
          <p className="text-muted-foreground max-w-xl">
            {location.pathname === '/app/tools' ? 
              'Access your digital tools to streamline your business operations and boost productivity' :
              'Use the sidebar to navigate between different tools and features'
            }
            {activeWorkspace && (
              <span className="block text-sm mt-1">
                Working in: <strong>{activeWorkspace.name}</strong>
              </span>
            )}
          </p>

          {/* Assessment Tools Quick Access */}
          {location.pathname === '/app/tools' && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4 text-foreground">Assessment Tools</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {assessmentTools.map((tool, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer group">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                          <tool.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">
                            {tool.title}
                          </h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            {tool.description}
                          </p>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="mt-2 p-0 h-auto text-primary hover:text-primary/80"
                            onClick={() => window.location.href = tool.path}
                          >
                            Start Assessment →
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={toggleAIPanel} 
            variant="outline" 
            className="gap-2 border-blue-200 hover:bg-blue-50 text-blue-700 shadow-sm transition-all duration-200 transform hover:-translate-y-0.5"
          >
            <Sparkles className="h-4 w-4" />
            AI Assistant
          </Button>
        </div>
      </div>
      
      <div className="flex gap-6 relative">
        <div className={`flex-1 transition-all duration-300`}>
          <Outlet />
        </div>

        {showAIPanel && (
          <Card className={`border-blue-200 shadow-sm transition-all duration-300 flex flex-col ${
            isPanelMaximized ? 'w-1/4 min-w-80' : 'w-80'
          } animate-fade-in`}>
            <div className="p-3 border-b bg-gradient-to-r from-blue-50 to-blue-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-blue-700 font-medium">
                <Bot className="h-4 w-4" />
                <span>AI Assistant</span>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-blue-200/50" onClick={togglePanelSize}>
                  {isPanelMaximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-blue-200/50" onClick={toggleAIPanel}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <CardContent className="p-4 flex-1 overflow-auto">
              <div className="text-sm text-muted-foreground mb-4">
                <p>Ask me anything about your digital tools. I can:</p>
                <ul className="mt-2 space-y-1">
                  <li className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-blue-500"></div>
                    <span>Recommend features based on your needs</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-blue-500"></div>
                    <span>Explain how to use specific tools</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-blue-500"></div>
                    <span>Analyze your data for insights</span>
                  </li>
                </ul>
              </div>
              <Separator className="my-4" />
              <div className="flex items-center gap-2 mt-auto">
                <div className="relative flex-1">
                  <input 
                    type="text" 
                    className="w-full border rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    placeholder="Type your question here..."
                  />
                  <MessageSquareText className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  Send
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ToolsLayout;
