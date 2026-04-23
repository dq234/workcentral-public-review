
import React from 'react';
import { Button } from "@/components/ui/button";
import { Bot, Sparkles } from 'lucide-react';

interface AIActionButtonsProps {
  onGenerateInsight: () => void;
  onTogglePanel: () => void;
  isPanelOpen: boolean;
}

const AIActionButtons: React.FC<AIActionButtonsProps> = ({
  onGenerateInsight,
  onTogglePanel,
  isPanelOpen
}) => {
  return (
    <div className="flex flex-wrap gap-2">
      <Button 
        size="sm" 
        variant="outline"
        className="bg-white/80 border-blue-200 text-blue-700 hover:bg-blue-50"
        onClick={onGenerateInsight}
      >
        <Sparkles className="h-4 w-4 mr-2 text-blue-500" />
        Generate AI Insight
      </Button>
      <Button 
        size="sm" 
        variant="outline"
        className="bg-white/80 border-blue-200 text-blue-700 hover:bg-blue-50"
        onClick={onTogglePanel}
      >
        <Bot className="h-4 w-4 mr-2 text-blue-500" />
        {isPanelOpen ? "Close AI Panel" : "Open AI Panel"}
      </Button>
    </div>
  );
};

export default AIActionButtons;
