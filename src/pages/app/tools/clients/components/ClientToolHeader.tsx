import React from 'react';
import { Button } from '@/components/ui/button';
import { Bot, Users, TrendingUp } from 'lucide-react';

interface ClientToolHeaderProps {
  showAIChat: boolean;
  setShowAIChat: (show: boolean) => void;
}

const ClientToolHeader: React.FC<ClientToolHeaderProps> = ({ 
  showAIChat, 
  setShowAIChat 
}) => {
  return (
    <div className="flex justify-between items-center">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Users className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">Client Management</h1>
        </div>
        <p className="text-muted-foreground">
          Manage your business and individual clients, track receivables, and monitor portal access
        </p>
      </div>
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => setShowAIChat(!showAIChat)}
          className="gap-2"
        >
          <Bot className="h-4 w-4" />
          {showAIChat ? 'Hide' : 'Show'} AI Assistant
        </Button>
      </div>
    </div>
  );
};

export default ClientToolHeader;