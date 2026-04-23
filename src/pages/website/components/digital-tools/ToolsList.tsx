
import React from 'react';
import { DigitalToolsData } from '../../types/business-setup';
import { digitalTools } from '../../constants/setup/digital-tools';
import ToolOption from './ToolOption';

interface ToolsListProps {
  tools: DigitalToolsData;
  onToolToggle: (toolId: string, checked: boolean) => void;
  formatPrice: (amount: number) => string;
}

const ToolsList: React.FC<ToolsListProps> = ({ 
  tools, 
  onToolToggle, 
  formatPrice 
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {digitalTools.map((tool) => (
        <ToolOption
          key={tool.id}
          id={tool.id}
          name={tool.name}
          description={tool.description}
          price={tool.price}
          isChecked={tools[tool.id as keyof DigitalToolsData]}
          onToggle={onToolToggle}
          formatPrice={formatPrice}
        />
      ))}
    </div>
  );
};

export default ToolsList;
