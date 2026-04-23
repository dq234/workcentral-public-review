
import React from 'react';
import { Button } from "@/components/ui/button";

interface NameSuggestionsProps {
  suggestions: string[];
  onSelectSuggestion?: (suggestion: string) => void;
}

const NameSuggestions: React.FC<NameSuggestionsProps> = ({ 
  suggestions,
  onSelectSuggestion 
}) => {
  if (suggestions.length === 0) return null;
  
  return (
    <div className="mt-4">
      <h3 className="text-sm font-medium mb-2">Suggested alternatives:</h3>
      <div className="space-y-2">
        {suggestions.map((suggestion, index) => (
          <div key={index} className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs"
              onClick={() => onSelectSuggestion && onSelectSuggestion(suggestion)}
            >
              {suggestion}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NameSuggestions;
