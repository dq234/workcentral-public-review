
import React from 'react';
import { Check } from 'lucide-react';

interface DataFlowItemProps {
  text: string;
}

const DataFlowItem: React.FC<DataFlowItemProps> = ({ text }) => {
  return (
    <li className="flex items-center text-sm">
      <Check className="h-4 w-4 text-green-500 mr-2" />
      {text}
    </li>
  );
};

export default DataFlowItem;
