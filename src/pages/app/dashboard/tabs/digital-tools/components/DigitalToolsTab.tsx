
import React, { useState } from 'react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import LoadingState from "../../digital-tools/LoadingState";
import { useNavigate } from 'react-router-dom';

// Define the DigitalTool type
export interface DigitalTool {
  id: string;
  name: string;
  description: string;
  category: string;
  status?: 'active' | 'inactive' | 'pending';
  icon?: string;
}

// Create mock components for the missing imports
const AIToolsIntegration: React.FC<{ toolContext: string }> = ({ toolContext }) => {
  return (
    <Card className="p-4 mb-6 bg-blue-50 border-blue-200">
      <h3 className="text-lg font-medium mb-2">AI Tools Integration</h3>
      <p className="text-sm text-gray-600 mb-4">
        Connect your {toolContext} with our AI assistant for enhanced productivity.
      </p>
      <Button variant="outline" size="sm">Enable AI Integration</Button>
    </Card>
  );
};

const CrossToolIntegration: React.FC<{ currentToolId: string; currentToolName: string }> = ({ currentToolId, currentToolName }) => {
  return (
    <Card className="p-4 bg-green-50 border-green-200">
      <h3 className="text-lg font-medium mb-2">Cross-Tool Integration</h3>
      <p className="text-sm text-gray-600 mb-4">
        Connect {currentToolName} with other tools in your workspace.
      </p>
      <Button variant="outline" size="sm">Manage Connections</Button>
    </Card>
  );
};

const ToolsHeader: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">Digital Tools</h2>
      <Button 
        variant="default" 
        onClick={() => navigate("/app/services/digital-tools")}
      >
        Add New Tool
      </Button>
    </div>
  );
};

const FilterTabs: React.FC<{ activeTab: string; onTabChange: (tab: string) => void }> = ({ activeTab, onTabChange }) => (
  <div className="flex space-x-2 border-b pb-2">
    {['all', 'productivity', 'communication', 'finance'].map(tab => (
      <Button 
        key={tab}
        variant={activeTab === tab ? "default" : "ghost"}
        onClick={() => onTabChange(tab)}
        className="capitalize"
      >
        {tab}
      </Button>
    ))}
  </div>
);

const ToolsGrid: React.FC<{ tools: DigitalTool[] }> = ({ tools }) => {
  const navigate = useNavigate();
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {tools.map(tool => (
        <Card key={tool.id} className="p-4">
          <h3 className="font-medium">{tool.name}</h3>
          <p className="text-sm text-gray-600">{tool.description}</p>
          <div className="mt-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate(`/app/tools/${tool.id.toLowerCase()}`)}
            >
              Open
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
};

const EmptyState: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="text-center py-12">
      <h3 className="text-xl font-medium mb-2">No Digital Tools Found</h3>
      <p className="text-gray-600 mb-6">Get started by adding your first digital tool</p>
      <Button onClick={() => navigate("/app/services/digital-tools")}>Add Digital Tool</Button>
    </div>
  );
};

const IntegrationHelp: React.FC = () => (
  <Card className="p-4 mt-6 bg-gray-50">
    <h3 className="text-lg font-medium mb-2">Need Help?</h3>
    <p className="text-sm text-gray-600">
      Learn how to integrate these tools with other services in your workspace.
    </p>
    <Button variant="link" className="p-0 mt-2">View Integration Guide</Button>
  </Card>
);

// Helper functions
const enhanceDigitalTools = (tools: DigitalTool[]): DigitalTool[] => {
  return tools.map(tool => ({
    ...tool,
    status: tool.status || 'active',
  }));
};

const getToolsByCategory = (tools: DigitalTool[], category: string): DigitalTool[] => {
  if (category === 'all') return tools;
  return tools.filter(tool => tool.category === category);
};

interface DigitalToolsTabProps {
  digitalTools?: DigitalTool[];
  isLoading: boolean;
}

const DigitalToolsTabContent: React.FC<DigitalToolsTabProps> = ({ digitalTools = [], isLoading }) => {
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();

  if (isLoading) {
    return <LoadingState />;
  }

  if (digitalTools.length === 0) {
    return <EmptyState />;
  }
  
  // Enhance digital tools with mock data
  const enhancedDigitalTools = enhanceDigitalTools(digitalTools);
  
  // Get filtered tools based on active tab
  const filteredTools = getToolsByCategory(enhancedDigitalTools, activeTab);

  return (
    <div className="space-y-6 animate-fade-in">
      <ToolsHeader />
      
      {/* AI Integration Banner */}
      <AIToolsIntegration toolContext="digital-tools" />
      
      {/* Tool Filtering Tabs */}
      <FilterTabs activeTab={activeTab} onTabChange={setActiveTab} />
      
      {/* Tools Grid */}
      <ToolsGrid tools={filteredTools} />

      {/* Cross-Tool Integration Section */}
      <div className="mt-8">
        <CrossToolIntegration 
          currentToolId="digital-tools"
          currentToolName="Digital Tools"
        />
      </div>

      {/* Integration Help Section */}
      <IntegrationHelp />
    </div>
  );
};

export default DigitalToolsTabContent;
