
import React from 'react';
import DigitalToolCard, { DigitalTool } from './DigitalToolCard';
import AddToolCard from './AddToolCard';

interface ToolsGridProps {
  tools: DigitalTool[];
}

const ToolsGrid: React.FC<ToolsGridProps> = ({ tools }) => {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <DigitalToolCard key={tool.id} tool={tool} />
      ))}
      <AddToolCard />
    </div>
  );
};

export default ToolsGrid;
