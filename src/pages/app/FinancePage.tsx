import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { InvoiceAutomationPanel } from '@/components/finance/InvoiceAutomationPanel';
import { ExpenseManagementHub } from '@/components/finance/ExpenseManagementHub';
import { BudgetTrackingDashboard } from '@/components/finance/BudgetTrackingDashboard';
import { FinancialReportingDashboard } from '@/components/finance/FinancialReportingDashboard';
import { ModernFinanceDashboard } from '@/components/finance/enhanced/ModernFinanceDashboard';
import { CanonicalInvoiceLedger } from '@/components/finance/CanonicalInvoiceLedger';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

const FinancePage: React.FC = () => {
  const { activeWorkspaceId } = useTenantIsolation();
  
  if (!activeWorkspaceId) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Financial Management</h1>
          <p className="text-muted-foreground">Please select a workspace to continue.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Financial Management</h1>
        <p className="text-muted-foreground">
          Comprehensive financial tools for invoice automation, expense management, budgeting, and reporting
        </p>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="automation">Invoice Automation</TabsTrigger>
          <TabsTrigger value="expenses">Expense Management</TabsTrigger>
          <TabsTrigger value="budgets">Budget Tracking</TabsTrigger>
          <TabsTrigger value="reports">Financial Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <div className="space-y-6">
            <CanonicalInvoiceLedger />
            <ModernFinanceDashboard />
          </div>
        </TabsContent>

        <TabsContent value="automation">
          <InvoiceAutomationPanel workspaceId={activeWorkspaceId} />
        </TabsContent>

        <TabsContent value="expenses">
          <ExpenseManagementHub workspaceId={activeWorkspaceId} />
        </TabsContent>

        <TabsContent value="budgets">
          <BudgetTrackingDashboard workspaceId={activeWorkspaceId} />
        </TabsContent>

        <TabsContent value="reports">
          <FinancialReportingDashboard workspaceId={activeWorkspaceId} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FinancePage;