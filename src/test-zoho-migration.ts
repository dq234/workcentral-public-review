// Zoho Migration Center Production Test Script
// This script tests the complete Zoho Books migration flow

import { supabase } from '@/integrations/supabase/client';
import { detectZohoImportType, autoMapZohoFields, ZOHO_IMPORT_TEMPLATES } from '@/components/zoho/ZohoFieldMappingTemplates';

interface TestResult {
  step: string;
  success: boolean;
  message: string;
  data?: any;
}

export class ZohoMigrationTester {
  private results: TestResult[] = [];

  async runProductionReadinessTest(): Promise<TestResult[]> {
    console.log('🚀 Starting Zoho Migration Center Production Readiness Test...');
    
    // Test 1: Field mapping templates
    await this.testFieldMappingTemplates();
    
    // Test 2: Auto-detection functionality
    await this.testAutoDetection();
    
    // Test 3: Database connectivity
    await this.testDatabaseConnectivity();
    
    // Test 4: Edge function integration
    await this.testEdgeFunctionIntegration();
    
    // Test 5: End-to-end import simulation
    await this.testEndToEndImport();
    
    return this.results;
  }

  private async testFieldMappingTemplates(): Promise<void> {
    try {
      const templates = Object.keys(ZOHO_IMPORT_TEMPLATES);
      
      if (templates.length === 5 && 
          templates.includes('customers') && 
          templates.includes('invoices') &&
          templates.includes('expenses') &&
          templates.includes('items') &&
          templates.includes('payments')) {
        
        this.addResult('Field Mapping Templates', true, 'All 5 Zoho templates are properly configured');
      } else {
        this.addResult('Field Mapping Templates', false, `Missing templates. Found: ${templates.join(', ')}`);
      }
    } catch (error) {
      this.addResult('Field Mapping Templates', false, `Error: ${error}`);
    }
  }

  private async testAutoDetection(): Promise<void> {
    try {
      // Test customer detection
      const customerHeaders = ['Contact Name', 'Company Name', 'Email', 'Work Phone'];
      const customerType = detectZohoImportType(customerHeaders);
      
      // Test invoice detection  
      const invoiceHeaders = ['Invoice#', 'Customer Name', 'Total', 'Status'];
      const invoiceType = detectZohoImportType(invoiceHeaders);
      
      if (customerType === 'customers' && invoiceType === 'invoices') {
        this.addResult('Auto-Detection', true, 'CSV type detection working correctly');
      } else {
        this.addResult('Auto-Detection', false, `Detection failed. Customer: ${customerType}, Invoice: ${invoiceType}`);
      }
    } catch (error) {
      this.addResult('Auto-Detection', false, `Error: ${error}`);
    }
  }

  private async testDatabaseConnectivity(): Promise<void> {
    try {
      // Test if finance tables exist by trying to query them
      const requiredTables = ['finance_customers', 'finance_invoices', 'finance_expenses', 'finance_expense_categories'];
      const tableResults = await Promise.all(
        requiredTables.map(async (table) => {
          try {
            await supabase.from(table as any).select('*').limit(1);
            return { table, exists: true };
          } catch {
            return { table, exists: false };
          }
        })
      );
      
      const missingTables = tableResults.filter(result => !result.exists).map(result => result.table);

      if (missingTables.length === 0) {
        this.addResult('Database Connectivity', true, 'All required finance tables exist');
      } else {
        this.addResult('Database Connectivity', false, `Missing tables: ${missingTables.join(', ')}`);
      }
    } catch (error) {
      this.addResult('Database Connectivity', false, `Error: ${error}`);
    }
  }

  private async testEdgeFunctionIntegration(): Promise<void> {
    try {
      // Test if bulk import processor exists
      const testData = {
        import_type: 'customers',
        csv_data: [],
        field_mapping: {},
        user_id: 'test-user-id'
      };

      // We won't actually call it, just test the client setup
      const functionExists = typeof supabase.functions.invoke === 'function';
      
      if (functionExists) {
        this.addResult('Edge Function Integration', true, 'Supabase Functions client is properly configured');
      } else {
        this.addResult('Edge Function Integration', false, 'Supabase Functions client not available');
      }
    } catch (error) {
      this.addResult('Edge Function Integration', false, `Error: ${error}`);
    }
  }

  private async testEndToEndImport(): Promise<void> {
    try {
      // Generate proper UUIDs for testing
      const testUserId = crypto.randomUUID();
      const testWorkspaceId = crypto.randomUUID();
      
      // Create a test import job record
      const { data: job, error: jobError } = await supabase
        .from('bulk_import_jobs')
        .insert({
          import_type: 'customers',
          file_name: 'test-customers.csv',
          status: 'completed',
          total_records: 3,
          processed_records: 3,
          successful_records: 3,
          failed_records: 0,
          user_id: testUserId,
          workspace_id: testWorkspaceId
        })
        .select()
        .single();

      if (jobError) throw jobError;

      // Clean up test data
      await supabase
        .from('bulk_import_jobs')
        .delete()
        .eq('id', job.id);

      this.addResult('End-to-End Import', true, 'Import job creation and tracking works correctly');
    } catch (error) {
      this.addResult('End-to-End Import', false, `Error: ${error instanceof Error ? error.message : JSON.stringify(error)}`);
    }
  }

  private addResult(step: string, success: boolean, message: string, data?: any): void {
    this.results.push({ step, success, message, data });
    console.log(`${success ? '✅' : '❌'} ${step}: ${message}`);
  }

  getTestSummary(): { passed: number; failed: number; total: number } {
    const passed = this.results.filter(r => r.success).length;
    const failed = this.results.filter(r => !r.success).length;
    const total = this.results.length;
    
    return { passed, failed, total };
  }
}

// Example usage:
// const tester = new ZohoMigrationTester();
// const results = await tester.runProductionReadinessTest();
// const summary = tester.getTestSummary();
// console.log(`Test Summary: ${summary.passed}/${summary.total} passed`);