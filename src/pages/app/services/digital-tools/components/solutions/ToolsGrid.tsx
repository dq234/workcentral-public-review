
import React from 'react';
import DigitalToolCard from './DigitalToolCard';
import { extendedDigitalTools, categorizedTools } from '../../data/tools-data';

interface ToolsGridProps {
  activeCategory: string;
  onSubscribe: (toolId: string, toolName: string) => void;
}

const ToolsGrid: React.FC<ToolsGridProps> = ({ activeCategory, onSubscribe }) => {
  const filteredTools = activeCategory === 'all' 
    ? extendedDigitalTools 
    : extendedDigitalTools.filter(tool => 
        categorizedTools[activeCategory as keyof typeof categorizedTools]?.includes(tool.id)
      );
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 staggered-fade-in">
      {filteredTools.map((tool) => (
        <DigitalToolCard 
          key={tool.id} 
          tool={tool} 
          onSubscribe={onSubscribe} 
        />
      ))}
    </div>
  );
};

export default ToolsGrid;
