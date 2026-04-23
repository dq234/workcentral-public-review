
import { OfficeSuite } from "@/types/workspace";

// Helper function to transform database data to OfficeSuite interface
export const transformToOfficeSuite = (suite: any): OfficeSuite => {
  return {
    id: suite.id,
    name: `${suite.location_name} - Suite ${suite.suite_number}`,
    size: `${suite.size_sqft} sq ft`,
    size_sqft: suite.size_sqft,
    capacity: suite.capacity,
    price_monthly: suite.price_monthly,
    price_quarterly: suite.price_monthly * 3 * 0.95, // 5% discount for quarterly
    price_yearly: suite.price_monthly * 12 * 0.9,   // 10% discount for yearly
    price_daily: Math.round((suite.price_monthly / 30) * 1.1), // Daily rate with small markup
    description: suite.description || '',
    location: suite.location_name,
    location_id: suite.location_id,
    location_name: suite.location_name,
    suite_number: suite.suite_number,
    status: suite.status,
    features: suite.features || [],
    amenities: suite.amenities || [],
    images: suite.images || [],
    floor_plan_url: suite.floor_plan_url || '',
    availability_date: suite.availability_date || new Date().toISOString()
  };
};
