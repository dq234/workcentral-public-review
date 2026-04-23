/**
 * Check-in Diagnostics - Open browser console at http://localhost:8080/kiosk and paste this script
 */

const runCheckInDiagnostics = async () => {
  console.log('🔍 Starting Check-in Diagnostics...\n');

  // Test 1: Check Supabase client
  console.log('1. Testing Supabase Connection...');
  try {
    const { supabase } = await import('./integrations/supabase/client.js');
    
    const { data: testConnection, error: connError } = await supabase
      .from('profiles')
      .select('count')
      .limit(1);
    
    if (connError) {
      console.error('❌ Supabase connection failed:', connError.message);
      return { success: false, error: 'Database connection failed' };
    } else {
      console.log('✅ Supabase connection successful');
    }
  } catch (error) {
    console.error('❌ Failed to load Supabase client:', error);
    return { success: false, error: 'Failed to load Supabase client' };
  }

  // Test 2: Check workspace locations
  console.log('\n2. Checking Workspace Locations...');
  try {
    const { supabase } = await import('./integrations/supabase/client.js');
    
    const { data: locations, error: locError } = await supabase
      .from('workspace_locations')
      .select('*');
    
    if (locError) {
      console.error('❌ Failed to fetch workspace locations:', locError.message);
      return { success: false, error: 'Cannot access workspace_locations table' };
    }
    
    if (!locations || locations.length === 0) {
      console.error('❌ No workspace locations found');
      console.log('💡 Fix: Add workspace locations in Supabase database');
      return { success: false, error: 'No workspace locations configured' };
    } else {
      console.log(`✅ Found ${locations.length} workspace location(s)`);
      locations.forEach(loc => console.log(`   - ${loc.name} (ID: ${loc.id})`));
    }
  } catch (error) {
    console.error('❌ Workspace locations test failed:', error);
    return { success: false, error: 'Workspace locations test failed' };
  }

  // Test 3: Check authentication state
  console.log('\n3. Checking Authentication State...');
  try {
    const { supabase } = await import('./integrations/supabase/client.js');
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError) {
      console.warn('⚠️ Auth check failed (might be normal for kiosk):', authError.message);
    }
    
    if (user) {
      console.log('✅ User authenticated:', user.email);
      
      // Check user profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('workspace_id, role')
        .eq('id', user.id)
        .single();
      
      if (profileError) {
        console.error('❌ Failed to fetch user profile:', profileError.message);
      } else {
        console.log('✅ User profile found:', profile);
      }
    } else {
      console.log('ℹ️ No authenticated user (anonymous kiosk mode)');
    }
  } catch (error) {
    console.error('❌ Authentication test failed:', error);
  }

  // Test 4: Test visitor check-in simulation
  console.log('\n4. Simulating Visitor Check-in...');
  try {
    const testVisitor = {
      first_name: 'Test',
      last_name: 'User',
      email: 'test@example.com',
      phone: '+1234567890',
      company: 'Test Company',
      purpose_of_visit: 'Meeting',
      visitor_type: 'business'
    };
    
    console.log('Test visitor data:', testVisitor);
    
    // Import check-in hook for testing
    const { useSmartCheckIn } = await import('./hooks/useSmartCheckIn.js');
    console.log('✅ Smart check-in hook loaded successfully');
    
  } catch (error) {
    console.error('❌ Failed to load check-in components:', error);
    return { success: false, error: 'Check-in components failed to load' };
  }

  // Test 5: Check required tables
  console.log('\n5. Checking Required Database Tables...');
  try {
    const { supabase } = await import('./integrations/supabase/client.js');
    
    const requiredTables = [
      'reception_visitors',
      'person_profiles', 
      'access_sessions',
      'workspace_locations',
      'profiles'
    ];
    
    for (const table of requiredTables) {
      const { error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (error) {
        console.error(`❌ Table '${table}' not accessible:`, error.message);
      } else {
        console.log(`✅ Table '${table}' accessible`);
      }
    }
  } catch (error) {
    console.error('❌ Database table check failed:', error);
  }

  console.log('\n🎯 Diagnostic Summary:');
  console.log('If you see any ❌ errors above, those need to be fixed first.');
  console.log('Common fixes:');
  console.log('- Add workspace locations to the database');
  console.log('- Check Supabase RLS policies');
  console.log('- Verify authentication configuration');
  
  return { success: true, message: 'Diagnostics completed - check console for details' };
};

// Auto-run if in browser
if (typeof window !== 'undefined') {
  window.runCheckInDiagnostics = runCheckInDiagnostics;
  console.log('💡 Diagnostics loaded! Run: runCheckInDiagnostics()');
}