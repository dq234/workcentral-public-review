
import React from 'react';
import { Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HRToolHeaderProps {
  showAIChat: boolean;
  setShowAIChat: (show: boolean) => void;
}

const HRToolHeader: React.FC<HRToolHeaderProps> = ({
  showAIChat,
  setShowAIChat
}) => {
  return (
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold mb-2">Human Resources</h1>
        <p className="text-muted-foreground">Manage employees, departments, and HR processes</p>
      </div>
      <Button 
        variant="outline" 
        className="gap-2 border-blue-200 hover:bg-blue-50 text-blue-700"
        onClick={() => setShowAIChat(!showAIChat)}
      >
        <Bot className="h-4 w-4" />
        {showAIChat ? 'Hide AI Assistant' : 'AI Assistant'}
      </Button>
    </div>
  );
};

export default HRToolHeader;
