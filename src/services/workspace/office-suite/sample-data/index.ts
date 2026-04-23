
import { OfficeSuite } from "@/types/workspace";
import { alakaSuites } from "./alaka-suites";
import { ogunlanaSuites } from "./ogunlana-suites";
import { ilupejuSuites } from "./ilupeju-suites";

// Sample office suites for when no data is found
export const getSampleOfficeSuites = (locationId?: string): OfficeSuite[] => {
  // Combine all sample suites
  const allSampleSuites = [...alakaSuites, ...ogunlanaSuites, ...ilupejuSuites];

  // Filter by location if specified
  if (locationId && locationId !== 'all') {
    return allSampleSuites.filter(suite => suite.location_id === locationId);
  }
  
  return allSampleSuites;
};
