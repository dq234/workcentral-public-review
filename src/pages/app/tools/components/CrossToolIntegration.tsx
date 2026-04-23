
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from 'lucide-react';

import { useCrossToolIntegration } from './cross-tool-integration/useCrossToolIntegration';
import ConnectionsTab from './cross-tool-integration/ConnectionsTab';
import DataFlowTab from './cross-tool-integration/DataFlowTab';
import { CrossToolIntegrationProps } from './cross-tool-integration/types';

const CrossToolIntegration: React.FC<CrossToolIntegrationProps> = ({
  currentToolId,
  currentToolName
}) => {
  const {
    connectedTools,
    activeTab,
    isSyncing,
    setActiveTab,
    handleSync,
    handleConnectionToggle
  } = useCrossToolIntegration(currentToolId);
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center">
          <Link className="h-5 w-5 mr-2 text-primary" />
          Cross-Tool Integration
        </CardTitle>
        <CardDescription>
          Connect and share data between {currentToolName} and other tools
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2 mb-4">
            <TabsTrigger value="connections">Connected Tools</TabsTrigger>
            <TabsTrigger value="dataflow">Data Flow</TabsTrigger>
          </TabsList>
          
          <TabsContent value="connections" className="space-y-4">
            <ConnectionsTab 
              connectedTools={connectedTools}
              isSyncing={isSyncing}
              onSync={handleSync}
              onConnectionToggle={handleConnectionToggle}
            />
          </TabsContent>
          
          <TabsContent value="dataflow">
            <DataFlowTab currentToolName={currentToolName} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default CrossToolIntegration;
