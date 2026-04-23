
import { supabase } from "@/integrations/supabase/client";
import { OfficeSuite } from "@/types/workspace";
import { transformToOfficeSuite } from "./utils";
import { getSampleOfficeSuites } from "./sample-data";
import { realOfficeSuites, getOfficeSuitesByLocation } from "@/data/workspace/office-suites";

// Office Suites
export const fetchOfficesSuites = async (locationId?: string): Promise<OfficeSuite[]> => {
  try {
    console.log("Fetching office suites with location:", locationId);
    
    let query = supabase
      .from('office_suites')
      .select('*');
    
    // Only apply location filter if we have a specific location (not 'all')
    if (locationId && locationId !== 'all') {
      console.log(`Applying location filter: ${locationId}`);
      query = query.eq('location_id', locationId);
    } else {
      console.log('No location filter applied (all locations)');
    }
    
    const { data, error } = await query.order('suite_number');
    
    if (error) {
      console.error('Error fetching office suites:', error);
      throw new Error(`Failed to fetch office suites: ${error.message}`);
    }
    
    // Transform the data to match our OfficeSuite interface
    const suites: OfficeSuite[] = data?.map(suite => transformToOfficeSuite(suite)) || [];
    
    // If no real data found, return real office suites data
    if (suites.length === 0) {
      console.log('No office suites found in database, using real data');
      return getOfficeSuitesByLocation(locationId || 'all');
    }
    
    return suites;
  } catch (error) {
    console.error('Error in fetchOfficesSuites:', error);
    // Return sample data in case of error
    console.log('Error fetching office suites, using sample data');
    return getSampleOfficeSuites(locationId);
  }
};

export const fetchOfficeSuiteById = async (id: string): Promise<OfficeSuite | null> => {
  try {
    if (!id) {
      console.error('No ID provided to fetchOfficeSuiteById');
      throw new Error('Office suite ID is required');
    }
    
    console.log(`Fetching office suite with ID: ${id}`);
    const { data, error } = await supabase
      .from('office_suites')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    
    if (error) {
      console.error('Error fetching office suite:', error);
      throw new Error(`Failed to fetch office suite: ${error.message}`);
    }
    
    if (!data) {
      console.log(`No office suite found with ID: ${id}, checking sample data`);
      const sampleSuites = getSampleOfficeSuites();
      const sampleSuite = sampleSuites.find(suite => suite.id === id);
      
      if (sampleSuite) {
        return sampleSuite;
      }
      
      return null;
    }
    
    return transformToOfficeSuite(data);
  } catch (error) {
    console.error('Error in fetchOfficeSuiteById:', error);
    
    // Try to find in sample data as fallback
    try {
      const sampleSuites = getSampleOfficeSuites();
      const sampleSuite = sampleSuites.find(suite => suite.id === id);
      
      if (sampleSuite) {
        return sampleSuite;
      }
    } catch (fallbackError) {
      console.error('Error in fallback sample data lookup:', fallbackError);
    }
    
    return null;
  }
};
