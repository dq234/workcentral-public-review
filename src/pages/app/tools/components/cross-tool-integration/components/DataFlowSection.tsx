
import React from 'react';
import DataFlowItem from './DataFlowItem';

interface DataFlowSectionProps {
  title: string;
  items: string[];
}

const DataFlowSection: React.FC<DataFlowSectionProps> = ({ title, items }) => {
  return (
    <div className="bg-muted/30 p-4 rounded-lg">
      <h3 className="text-sm font-medium mb-2">{title}</h3>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <DataFlowItem key={index} text={item} />
        ))}
      </ul>
    </div>
  );
};

export default DataFlowSection;
