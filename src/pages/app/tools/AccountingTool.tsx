
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSubscription } from '@/hooks/useSubscription';
import { Bot } from 'lucide-react';
import AIToolsAssistant from './components/AIToolsAssistant';
import AIInsightsPanel from './components/AIInsightsPanel';
import useToolsAI from './hooks/useToolsAI';
import { Button } from '@/components/ui/button';
import DashboardTab from './accounting/tabs/DashboardTab';
import TransactionsTab from './accounting/tabs/TransactionsTab';
import InvoicesTab from './accounting/tabs/InvoicesTab';
import ExpensesTab from './accounting/tabs/ExpensesTab';
import ReportsTab from './accounting/tabs/ReportsTab';
import { CurrencyManagement } from './accounting/components/CurrencyManagement';
import { BankReconciliation } from './accounting/components/BankReconciliation';
import { EnhancedReporting } from './accounting/components/EnhancedReporting';
import { AutomatedInvoiceProcessing } from './accounting/components/AutomatedInvoiceProcessing';
import { RecurringTransactionAutomation } from './accounting/components/RecurringTransactionAutomation';
import { PaymentGatewayIntegration } from './accounting/components/PaymentGatewayIntegration';
import { ApprovalWorkflowManager } from './accounting/components/ApprovalWorkflowManager';
import AdvancedAnalytics from './accounting/components/AdvancedAnalytics';

const AccountingTool: React.FC = () => {
  const [showAIChat, setShowAIChat] = React.useState(false);
  const { aiState, generateAIInsight, dismissInsight } = useToolsAI();
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Generate a financial insight when the tool loads
  React.useEffect(() => {
    if (aiState.aiInsights.filter(insight => insight.tool === 'Accounting').length === 0) {
      generateAIInsight('Accounting');
    }
  }, []);
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">Accounting</h1>
          <p className="text-muted-foreground">Manage your business finances and accounting</p>
        </div>
        <Button 
          variant="outline" 
          className="gap-2 border-blue-200 hover:bg-blue-50 text-blue-700"
          onClick={() => setShowAIChat(!showAIChat)}
        >
          <Bot className="h-4 w-4" />
          {showAIChat ? 'Hide AI Assistant' : 'AI Assistant'}
        </Button>
      </div>
      
      <div className="flex gap-6">
        <div className={`${showAIChat ? 'w-2/3' : 'w-full'}`}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="flex w-full overflow-x-auto mb-6 h-auto flex-wrap gap-1">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
              <TabsTrigger value="invoices">Invoices</TabsTrigger>
              <TabsTrigger value="expenses">Expenses</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
              <TabsTrigger value="currencies">Currencies</TabsTrigger>
              <TabsTrigger value="reconciliation">Bank Recon</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="ai-analytics">AI Analytics</TabsTrigger>
              <TabsTrigger value="automation">Automation</TabsTrigger>
              <TabsTrigger value="ocr">OCR Processing</TabsTrigger>
              <TabsTrigger value="payments">Payment Gateways</TabsTrigger>
              <TabsTrigger value="approvals">Approvals</TabsTrigger>
            </TabsList>
            
            <TabsContent value="dashboard">
              <DashboardTab />
            </TabsContent>
            
            <TabsContent value="transactions">
              <TransactionsTab />
            </TabsContent>
            
            <TabsContent value="invoices">
              <InvoicesTab />
            </TabsContent>
            
            <TabsContent value="expenses">
              <ExpensesTab />
            </TabsContent>
            
            <TabsContent value="reports">
              <ReportsTab />
            </TabsContent>
            
            <TabsContent value="currencies">
              <CurrencyManagement />
            </TabsContent>
            
            <TabsContent value="reconciliation">
              <BankReconciliation />
            </TabsContent>
            
            <TabsContent value="analytics">
              <EnhancedReporting />
            </TabsContent>

            <TabsContent value="ai-analytics">
              <AdvancedAnalytics />
            </TabsContent>
            
            <TabsContent value="automation">
              <RecurringTransactionAutomation />
            </TabsContent>
            
            <TabsContent value="ocr">
              <AutomatedInvoiceProcessing />
            </TabsContent>

            <TabsContent value="payments">
              <PaymentGatewayIntegration />
            </TabsContent>

            <TabsContent value="approvals">
              <ApprovalWorkflowManager />
            </TabsContent>
          </Tabs>
          
          <div className="mt-8">
            <h3 className="text-lg font-medium mb-4">AI-Powered Insights</h3>
            <AIInsightsPanel 
              insights={aiState.aiInsights.filter(insight => insight.tool === 'Accounting')}
              onDismiss={dismissInsight}
              onRefresh={() => generateAIInsight('Accounting')}
              isLoading={aiState.isAIProcessing}
            />
          </div>
        </div>
        
        {showAIChat && (
          <div className="w-1/3">
            <AIToolsAssistant toolContext="Accounting" />
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountingTool;
