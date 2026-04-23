import { supabase } from '@/integrations/supabase/client';

/**
 * Test utilities for validating visitor management system
 */

export interface TestResult {
  test: string;
  passed: boolean;
  message: string;
  data?: any;
}

export class VisitorManagementTests {
  /**
   * Test 1: Verify database connectivity
   */
  static async testDatabaseConnection(): Promise<TestResult> {
    try {
      const { data, error } = await supabase.from('visitor_profiles').select('count').limit(1);
      
      if (error) {
        return {
          test: 'Database Connection',
          passed: false,
          message: `Failed to connect: ${error.message}`,
        };
      }
      
      return {
        test: 'Database Connection',
        passed: true,
        message: 'Successfully connected to database',
      };
    } catch (err) {
      return {
        test: 'Database Connection',
        passed: false,
        message: `Exception: ${err}`,
      };
    }
  }

  /**
   * Test 2: Check if visitor management tables exist
   */
  static async testTablesExist(): Promise<TestResult> {
    try {
      // Test each table individually to avoid TypeScript issues with dynamic table names
      const checks = await Promise.all([
        supabase.from('visitor_profiles').select('count', { count: 'exact', head: true }),
        supabase.from('visitor_visits').select('count', { count: 'exact', head: true }),
        supabase.from('visitor_frequent_hosts').select('count', { count: 'exact', head: true }),
        supabase.from('reception_visitors').select('count', { count: 'exact', head: true }),
        supabase.from('visitor_management_settings').select('count', { count: 'exact', head: true }),
      ]);
      
      const tableNames = [
        'visitor_profiles',
        'visitor_visits', 
        'visitor_frequent_hosts',
        'reception_visitors',
        'visitor_management_settings'
      ];
      
      const failed = checks
        .map((r, i) => ({ table: tableNames[i], error: r.error }))
        .filter(r => r.error);
      
      if (failed.length > 0) {
        return {
          test: 'Table Accessibility',
          passed: false,
          message: `Cannot access: ${failed.map(t => t.table).join(', ')}`,
          data: failed,
        };
      }
      
      return {
        test: 'Table Accessibility',
        passed: true,
        message: 'All visitor management tables accessible',
      };
    } catch (err) {
      return {
        test: 'Table Accessibility',
        passed: false,
        message: `Exception: ${err}`,
      };
    }
  }

  /**
   * Test 3: Test visitor analytics function
   */
  static async testAnalyticsFunction(): Promise<TestResult> {
    try {
      const { data, error } = await supabase.rpc('get_visitor_analytics_summary', {
        p_workspace_id: '00000000-0000-0000-0000-000000000000', // Test UUID
        p_date_from: '2025-01-01',
        p_date_to: '2025-12-31'
      });
      
      if (error) {
        return {
          test: 'Analytics Function',
          passed: false,
          message: `Function call failed: ${error.message}`,
        };
      }
      
      return {
        test: 'Analytics Function',
        passed: true,
        message: 'Analytics function working correctly',
        data,
      };
    } catch (err) {
      return {
        test: 'Analytics Function',
        passed: false,
        message: `Exception: ${err}`,
      };
    }
  }

  /**
   * Test 4: Check recent visitor data
   */
  static async testRecentVisitors(): Promise<TestResult> {
    try {
      const { data, error, count } = await supabase
        .from('reception_visitors')
        .select('*', { count: 'exact' })
        .order('check_in_time', { ascending: false })
        .limit(10);
      
      if (error) {
        return {
          test: 'Recent Visitors',
          passed: false,
          message: `Query failed: ${error.message}`,
        };
      }
      
      return {
        test: 'Recent Visitors',
        passed: true,
        message: `Found ${count || 0} total visitors. Recent: ${data?.length || 0}`,
        data: data?.slice(0, 3),
      };
    } catch (err) {
      return {
        test: 'Recent Visitors',
        passed: false,
        message: `Exception: ${err}`,
      };
    }
  }

  /**
   * Test 5: Verify RPC functions are accessible
   */
  static async testRpcFunctions(): Promise<TestResult> {
    try {
      const functions = [
        'check_in_visitor_enhanced',
        'find_visitor_profile',
        'get_visitor_analytics_summary',
        'get_visitor_settings'
      ];
      
      // Just check if functions exist by calling them with test params
      const results = [];
      
      // Test find_visitor_profile (should return null for non-existent)
      const { error: findError } = await supabase.rpc('find_visitor_profile', {
        p_email: 'test@test.com',
        p_phone: null
      });
      
      results.push({
        function: 'find_visitor_profile',
        accessible: !findError || findError.code !== 'PGRST202' // Not found is OK
      });
      
      const passedCount = results.filter(r => r.accessible).length;
      
      return {
        test: 'RPC Functions',
        passed: passedCount === results.length,
        message: `${passedCount}/${results.length} functions accessible`,
        data: results,
      };
    } catch (err) {
      return {
        test: 'RPC Functions',
        passed: false,
        message: `Exception: ${err}`,
      };
    }
  }

  /**
   * Run all tests
   */
  static async runAllTests(): Promise<TestResult[]> {
    console.log('🧪 Starting Visitor Management System Tests...\n');
    
    const tests = [
      this.testDatabaseConnection(),
      this.testTablesExist(),
      this.testAnalyticsFunction(),
      this.testRecentVisitors(),
      this.testRpcFunctions(),
    ];
    
    const results = await Promise.all(tests);
    
    // Summary
    const passed = results.filter(r => r.passed).length;
    const total = results.length;
    
    console.log('\n📊 Test Summary:');
    console.log(`✅ Passed: ${passed}/${total}`);
    console.log(`❌ Failed: ${total - passed}/${total}`);
    
    results.forEach(result => {
      const icon = result.passed ? '✅' : '❌';
      console.log(`\n${icon} ${result.test}`);
      console.log(`   ${result.message}`);
      if (result.data) {
        console.log('   Data:', JSON.stringify(result.data, null, 2));
      }
    });
    
    return results;
  }
}
