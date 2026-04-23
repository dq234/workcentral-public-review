
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, BarChart3, Mail, Users, Settings, ArrowRight, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export interface DigitalTool {
  id: string;
  name: string;
  type: string;
  status: string;
  subscription_tier?: string;
  last_used?: string;
  ai_enabled?: boolean;
  integrations?: string[];
}

interface DigitalToolCardProps {
  tool: DigitalTool;
}

const getToolIcon = (type: string | undefined) => {
  // Add null check to prevent error when type is undefined
  if (!type) {
    return <Database className="h-5 w-5 text-primary" />;
  }
  
  switch(type.toLowerCase()) {
    case 'analytics':
      return <BarChart3 className="h-5 w-5 text-primary" />;
    case 'communication':
      return <Mail className="h-5 w-5 text-primary" />;
    case 'crm':
      return <Users className="h-5 w-5 text-primary" />;
    default:
      return <Database className="h-5 w-5 text-primary" />;
  }
};

const DigitalToolCard: React.FC<DigitalToolCardProps> = ({ tool }) => {
  return (
    <Card 
      className="hover:shadow-md transition-all duration-300 hover:translate-y-[-2px] border-muted/40 bg-card/60 backdrop-blur-sm"
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-md bg-muted/70">
              {getToolIcon(tool.type)}
            </div>
            <div>
              <CardTitle className="text-base font-medium flex items-center gap-2">
                {tool.name}
                {tool.ai_enabled && (
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                )}
              </CardTitle>
              <CardDescription>{tool.type}</CardDescription>
            </div>
          </div>
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            tool.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
          }`}>
            {tool.status}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center text-sm text-muted-foreground">
              <Database className="mr-1 h-4 w-4" />
              {tool.subscription_tier || 'Standard'}
            </div>
            
            {tool.last_used && (
              <div className="text-xs text-muted-foreground">
                Last used: {new Date(tool.last_used).toLocaleDateString()}
              </div>
            )}
          </div>
          
          {tool.integrations && tool.integrations.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {tool.integrations.map((integration, idx) => (
                <Badge key={idx} variant="outline" className="text-xs bg-muted/50">
                  {integration}
                </Badge>
              ))}
            </div>
          )}
          
          <div className="flex items-center justify-between pt-2">
            <Button 
              asChild 
              variant="ghost" 
              size="sm" 
              className="gap-1 hover:bg-primary/5"
            >
              <Link to={`/app/tools/${tool.id}`}>
                <Settings className="mr-1 h-4 w-4" />
                Manage
              </Link>
            </Button>
            
            <Button 
              asChild 
              variant="ghost" 
              size="sm" 
              className="gap-1 hover:bg-primary/5"
            >
              <Link to={`/app/tools/${tool.id}`}>
                <ArrowRight className="mr-1 h-4 w-4" />
                Open
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DigitalToolCard;
