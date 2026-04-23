import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useClients } from './clients/hooks/useClients';
import ClientsListTab from './clients/components/ClientsListTab';
import ClientDetail from './clients/components/ClientDetail';
import AddClientDialog from './clients/components/AddClientDialog';
import ClientPortalTab from './clients/components/ClientPortalTab';
import ClientDocumentsTab from './clients/components/ClientDocumentsTab';
import ClientAgreementsTab from './clients/components/ClientAgreementsTab';
import ClientReportsTab from './clients/components/ClientReportsTab';
import ClientToolHeader from './clients/components/ClientToolHeader';
import AIInsightsPanel from './components/AIInsightsPanel';
import AIToolsAssistant from './components/AIToolsAssistant';
import useToolsAI from './hooks/useToolsAI';

const ClientManagementTool: React.FC = () => {
  const [showAIChat, setShowAIChat] = useState(false);
  const { aiState, generateAIInsight, dismissInsight } = useToolsAI();
  const [activeTab, setActiveTab] = useState('clients');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  
  const {
    clients,
    filteredClients,
    isLoading,
    searchQuery,
    setSearchQuery,
    sortField,
    sortOrder,
    handleSort,
    filterType,
    setFilterType,
    filterStatus,
    setFilterStatus,
    clientStats,
    addClientMutation,
    updateClientMutation,
    deleteClientMutation
  } = useClients();
  
  const handleClientSelect = (clientId: string) => {
    setSelectedClientId(clientId);
  };
  
  // Generate a Client insight when the tool loads
  React.useEffect(() => {
    if (aiState.aiInsights.filter(insight => insight.tool === 'Client').length === 0) {
      generateAIInsight('Client');
    }
  }, []);
  
  const selectedClient = clients.find(client => client.id === selectedClientId);
  
  return (
    <div className="space-y-6">
      <ClientToolHeader 
        showAIChat={showAIChat} 
        setShowAIChat={setShowAIChat} 
      />
      
      <div className="flex gap-6">
        <div className={`${showAIChat ? 'w-2/3' : 'w-full'}`}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex justify-between items-center mb-6">
              <TabsList>
                <TabsTrigger value="clients">Clients</TabsTrigger>
                <TabsTrigger value="portal">Client Portal</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="agreements">Agreements</TabsTrigger>
                <TabsTrigger value="reports">Reports</TabsTrigger>
              </TabsList>
              
              {activeTab === 'clients' && !selectedClientId && (
                <AddClientDialog 
                  addClientMutation={addClientMutation}
                />
              )}
            </div>
            
            <TabsContent value="clients" className="space-y-6">
              {selectedClientId && selectedClient ? (
                <ClientDetail 
                  client={selectedClient}
                  onBack={() => setSelectedClientId(null)}
                  updateClientMutation={updateClientMutation}
                />
              ) : (
                <ClientsListTab 
                  clients={clients}
                  filteredClients={filteredClients}
                  isLoading={isLoading}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  sortField={sortField}
                  sortOrder={sortOrder}
                  handleSort={handleSort}
                  filterType={filterType}
                  setFilterType={setFilterType}
                  filterStatus={filterStatus}
                  setFilterStatus={setFilterStatus}
                  clientStats={clientStats}
                  addClientMutation={addClientMutation}
                  updateClientMutation={updateClientMutation}
                  deleteClientMutation={deleteClientMutation}
                  onClientSelect={handleClientSelect}
                />
              )}
            </TabsContent>
            
            <TabsContent value="portal" className="space-y-6">
              <ClientPortalTab clients={clients} />
            </TabsContent>
            
            <TabsContent value="documents">
              <ClientDocumentsTab />
            </TabsContent>
            
            <TabsContent value="agreements">
              <ClientAgreementsTab />
            </TabsContent>
            
            <TabsContent value="reports">
              <ClientReportsTab clientStats={clientStats} />
            </TabsContent>
          </Tabs>
          
          <div className="mt-8">
            <h3 className="text-lg font-medium mb-4">AI-Powered Client Insights</h3>
            <AIInsightsPanel 
              insights={aiState.aiInsights.filter(insight => insight.tool === 'Client')}
              onDismiss={dismissInsight}
              onRefresh={() => generateAIInsight('Client')}
              isLoading={aiState.isAIProcessing}
            />
          </div>
        </div>
        
        {showAIChat && (
          <div className="w-1/3">
            <AIToolsAssistant toolContext="Client Management" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientManagementTool;