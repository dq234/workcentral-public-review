// Debug script to test check-in functionality
import { supabase } from './integrations/supabase/client.js';

const testCheckInFlow = async () => {
  console.log('🔍 Testing check-in flow...');
  
  try {
    // Test 1: Database connectivity
    console.log('1. Testing database connectivity...');
    const { data: testData, error: testError } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);
    
    if (testError) {
      console.error('❌ Database connection failed:', testError);
      return;
    } else {
      console.log('✅ Database connection successful');
    }
    
    // Test 2: Check required tables exist
    console.log('2. Checking required tables...');
    const tables = ['reception_visitors', 'workspace_locations', 'person_profiles', 'access_sessions'];
    
    for (const table of tables) {
      const { error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (error) {
        console.error(`❌ Table ${table} not accessible:`, error.message);
      } else {
        console.log(`✅ Table ${table} accessible`);
      }
    }
    
    // Test 3: Check workspace configuration
    console.log('3. Checking workspace locations...');
    const { data: locations, error: locError } = await supabase
      .from('workspace_locations')
      .select('*');
    
    if (locError) {
      console.error('❌ Failed to fetch locations:', locError);
    } else {
      console.log(`✅ Found ${locations?.length || 0} workspace locations`);
      if (locations?.length === 0) {
        console.warn('⚠️ No workspace locations configured - this will cause check-in failures');
      }
    }
    
    // Test 4: Simulate visitor check-in data
    console.log('4. Testing visitor data validation...');
    const testVisitor = {
      first_name: 'Test',
      last_name: 'Visitor', 
      email: 'test@example.com',
      phone: '+1234567890',
      company: 'Test Company',
      visitor_type: 'business',
      purpose_of_visit: 'Meeting',
      workspace_id: locations?.[0]?.workspace_id || 'test-workspace'
    };
    
    console.log('Test visitor data:', testVisitor);
    
    // Test 5: Check user profile access
    console.log('5. Checking user profile access...');
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('workspace_id')
      .maybeSingle();
    
    if (profileError) {
      console.error('❌ Profile access failed:', profileError);
    } else if (!profile) {
      console.warn('⚠️ No user profile found - anonymous check-in mode');
    } else {
      console.log('✅ User profile found, workspace:', profile.workspace_id);
    }
    
  } catch (error) {
    console.error('💥 Test failed with error:', error);
  }
};

// Run the test
testCheckInFlow();