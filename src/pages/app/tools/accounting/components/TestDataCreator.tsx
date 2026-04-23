import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Database, 
  Users, 
  FileText, 
  DollarSign, 
  CheckCircle2, 
  AlertCircle,
  PlayCircle,
  TestTube
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface TestDataCreatorProps {
  workspaceId?: string;
}

interface TestProgress {
  step: string;
  completed: boolean;
  error?: string;
}

/** Test tax percentage — mirrors DB policy for test data seeding */
const TEST_TAX_PCT = 7.5;

const TestDataCreator: React.FC<TestDataCreatorProps> = ({ workspaceId }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [progress, setProgress] = useState<TestProgress[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const { toast } = useToast();

  const testSteps = [
    { key: 'customers', label: 'Create Test Customers', icon: Users },
    { key: 'invoices', label: 'Create Sample Invoices', icon: FileText },
    { key: 'recurring', label: 'Setup Recurring Templates', icon: PlayCircle },
    { key: 'expenses', label: 'Add Expense Categories', icon: DollarSign },
  ];

  const updateProgress = (step: string, completed: boolean, error?: string) => {
    setProgress(prev => {
      const existing = prev.find(p => p.step === step);
      if (existing) {
        existing.completed = completed;
        existing.error = error;
        return [...prev];
      }
      return [...prev, { step, completed, error }];
    });
  };

  const createTestData = async () => {
    if (!workspaceId) {
      toast({
        title: "Error",
        description: "Workspace ID is required",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    setProgress([]);
    setCurrentStep(0);

    try {
      // Step 1: Create Test Customers
      setCurrentStep(1);
      updateProgress('customers', false);
      
      const testCustomers = [
        {
          workspace_id: workspaceId,
          business_name: 'Acme Corporation',
          contact_person: 'John Smith',
          email: 'john@acme.com',
          phone: '+1-555-0123',
          address: '123 Business St, City, State 12345',
          tax_number: 'TAX123456789',
        },
        {
          workspace_id: workspaceId,
          business_name: 'Tech Solutions Ltd',
          contact_person: 'Sarah Johnson',
          email: 'sarah@techsolutions.com',
          phone: '+1-555-0456',
          address: '456 Innovation Ave, Tech City, TC 67890',
          tax_number: 'TAX987654321',
        },
        {
          workspace_id: workspaceId,
          business_name: 'Global Services Inc',
          contact_person: 'Mike Chen',
          email: 'mike@globalservices.com',
          phone: '+1-555-0789',
          address: '789 Enterprise Blvd, Metro, MT 54321',
          tax_number: 'TAX456789123',
        }
      ];

      const { data: customers, error: customerError } = await supabase
        .from('finance_customers')
        .upsert(testCustomers, { onConflict: 'email' })
        .select();

      if (customerError) throw customerError;
      updateProgress('customers', true);

      // Step 2: Create Sample Invoices
      setCurrentStep(2);
      updateProgress('invoices', false);

      if (customers && customers.length > 0) {
        const sampleInvoices = customers.map((customer, index) => ({
          workspace_id: workspaceId,
          customer_id: customer.id,
          invoice_number: `INV-TEST-${String(index + 1).padStart(3, '0')}`,
          invoice_date: new Date().toISOString().split('T')[0],
          due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: ['draft', 'sent', 'paid'][index % 3] as 'draft' | 'sent' | 'paid',
          subtotal_amount: (index + 1) * 1000,
          tax_rate: TEST_TAX_PCT,
          tax_amount: (index + 1) * 1000 * (TEST_TAX_PCT / 100),
          total_amount: (index + 1) * 1000 * (1 + TEST_TAX_PCT / 100),
          notes: `Test invoice #${index + 1} - Sample data for testing`,
          payment_terms: 'Net 30',
        }));

        const { error: invoiceError } = await supabase
          .from('finance_invoices')
          .upsert(sampleInvoices, { onConflict: 'invoice_number' });

        if (invoiceError) throw invoiceError;
      }
      updateProgress('invoices', true);

      // Step 3: Create Recurring Invoice Templates
      setCurrentStep(3);
      updateProgress('recurring', false);

      if (customers && customers.length > 0) {
        const recurringTemplate = {
          workspace_id: workspaceId,
          customer_id: customers[0].id,
          template_name: 'Monthly Service Fee',
          frequency: 'monthly' as const,
          interval_count: 1,
          start_date: new Date().toISOString().split('T')[0],
          next_invoice_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Tomorrow
          invoice_template: {
            items: [
              {
                description: 'Monthly Service Fee',
                quantity: 1,
                unit_price: 500,
                total_amount: 500,
                tax_rate: TEST_TAX_PCT,
              }
            ],
            payment_terms: 'Net 15',
            notes: 'Monthly recurring service fee',
          },
          is_active: true,
        };

        const { error: recurringError } = await supabase
          .from('finance_recurring_invoices')
          .upsert([recurringTemplate], { onConflict: 'template_name,workspace_id' });

        if (recurringError) throw recurringError;
      }
      updateProgress('recurring', true);

      // Step 4: Create Expense Categories
      setCurrentStep(4);
      updateProgress('expenses', false);

      const expenseCategories = [
        {
          workspace_id: workspaceId,
          name: 'Office Supplies',
          description: 'Office supplies and stationery',
          budget_limit: 1000,
          is_active: true,
        },
        {
          workspace_id: workspaceId,
          name: 'Software Subscriptions',
          description: 'Monthly software and SaaS subscriptions',
          budget_limit: 5000,
          is_active: true,
        },
        {
          workspace_id: workspaceId,
          name: 'Travel & Transportation',
          description: 'Business travel and transportation costs',
          budget_limit: 3000,
          is_active: true,
        }
      ];

      const { error: expenseError } = await supabase
        .from('finance_expense_categories')
        .upsert(expenseCategories, { onConflict: 'name,workspace_id' });

      if (expenseError) throw expenseError;
      updateProgress('expenses', true);

      setCurrentStep(4);
      toast({
        title: "Test Data Created Successfully!",
        description: "All sample data has been created. You can now test the accounting features.",
      });

    } catch (error: any) {
      const currentStepName = testSteps[currentStep - 1]?.key || 'unknown';
      updateProgress(currentStepName, false, error.message);
      
      toast({
        title: "Error Creating Test Data",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const progressPercentage = (currentStep / testSteps.length) * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TestTube className="h-5 w-5" />
          Test Data Creator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground">
          Create sample customers, invoices, and recurring templates to test all accounting features.
        </div>

        {isCreating && (
          <div className="space-y-4">
            <Progress value={progressPercentage} className="w-full" />
            <div className="text-sm text-center text-muted-foreground">
              Step {currentStep} of {testSteps.length}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {testSteps.map((step, index) => {
            const stepProgress = progress.find(p => p.step === step.key);
            const Icon = step.icon;
            
            return (
              <div
                key={step.key}
                className="flex items-center gap-3 p-3 border rounded-lg"
              >
                <Icon className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <div className="text-sm font-medium">{step.label}</div>
                </div>
                <div>
                  {stepProgress?.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : stepProgress?.error ? (
                    <AlertCircle className="h-4 w-4 text-red-600" />
                  ) : currentStep === index + 1 && isCreating ? (
                    <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <div className="h-4 w-4 border-2 border-gray-300 rounded-full" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {progress.some(p => p.error) && (
          <div className="space-y-2">
            <div className="text-sm font-medium text-red-600">Errors:</div>
            {progress
              .filter(p => p.error)
              .map((p, index) => (
                <div key={index} className="text-xs text-red-600 bg-red-50 p-2 rounded">
                  <strong>{p.step}:</strong> {p.error}
                </div>
              ))}
          </div>
        )}

        <Button
          onClick={createTestData}
          disabled={isCreating || !workspaceId}
          className="w-full"
        >
          {isCreating ? (
            <>
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              Creating Test Data...
            </>
          ) : (
            <>
              <Database className="h-4 w-4 mr-2" />
              Create Test Data
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export default TestDataCreator;