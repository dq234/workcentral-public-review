
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from "@/components/ui/button";
import DataFlowSection from './components/DataFlowSection';

interface DataFlowTabProps {
  currentToolName: string;
}

const DataFlowTab: React.FC<DataFlowTabProps> = ({ currentToolName }) => {
  const sharedData = [
    'Customer contact information',
    'Activity history and interactions',
    'Performance metrics and analytics'
  ];
  
  const receivedData = [
    'User account details',
    'Shared project information',
    'Integration status and health'
  ];

  return (
    <div className="space-y-4">
      <DataFlowSection
        title={`Data Shared from ${currentToolName}`}
        items={sharedData}
      />
      
      <DataFlowSection
        title={`Data Received by ${currentToolName}`}
        items={receivedData}
      />
      
      <Button size="sm" className="w-full mt-2">
        Configure Data Sharing Settings
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
};

export default DataFlowTab;
