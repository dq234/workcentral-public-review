
import React from 'react';
import { Zap } from 'lucide-react';

interface AIProcessingIndicatorProps {
  isProcessing: boolean;
}

const AIProcessingIndicator: React.FC<AIProcessingIndicatorProps> = ({ isProcessing }) => {
  if (!isProcessing) return null;
  
  return (
    <div className="flex items-center gap-2 text-sm text-blue-700 animate-pulse">
      <Zap className="h-4 w-4" />
      AI is analyzing your data...
    </div>
  );
};

export default AIProcessingIndicator;
