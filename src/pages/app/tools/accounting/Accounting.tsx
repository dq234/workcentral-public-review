
import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Calculator, 
  Receipt, 
  TrendingUp, 
  DollarSign, 
  FileText, 
  BarChart3,
  Settings,
  Repeat
} from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';

// Import existing tab components
import DashboardTab from './tabs/DashboardTab';
import InvoicesTab from './tabs/InvoicesTab';
import ExpensesTab from './tabs/ExpensesTab';
import TransactionsTab from './tabs/TransactionsTab';
import ReportsTab from './tabs/ReportsTab';
import RecurringInvoiceManager from './components/RecurringInvoiceManager';
import AdvancedReports from './components/AdvancedReports';
import TestDataCreator from './components/TestDataCreator';

const Accounting: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { activeWorkspace } = useWorkspace();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Accounting & Finance</h1>
          <p className="text-muted-foreground mt-1">Comprehensive financial management system</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="invoices" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Invoices
          </TabsTrigger>
          <TabsTrigger value="expenses" className="flex items-center gap-2">
            <Receipt className="h-4 w-4" />
            Expenses
          </TabsTrigger>
          <TabsTrigger value="transactions" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Transactions
          </TabsTrigger>
          <TabsTrigger value="recurring" className="flex items-center gap-2">
            <Repeat className="h-4 w-4" />
            Recurring
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <DashboardTab />
        </TabsContent>

        <TabsContent value="invoices" className="space-y-6">
          <InvoicesTab />
        </TabsContent>

        <TabsContent value="expenses" className="space-y-6">
          <ExpensesTab />
        </TabsContent>

        <TabsContent value="transactions" className="space-y-6">
          <TransactionsTab />
        </TabsContent>

        <TabsContent value="recurring" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Repeat className="h-5 w-5" />
                  Recurring Invoices
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RecurringInvoiceManager workspaceId={activeWorkspace?.id} />
              </CardContent>
            </Card>
            
            <TestDataCreator workspaceId={activeWorkspace?.id} />
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <ReportsTab />
            <Card>
              <CardHeader>
                <CardTitle>Advanced Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <AdvancedReports workspaceId={activeWorkspace?.id} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Accounting;
