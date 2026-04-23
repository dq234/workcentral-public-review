import { supabase } from '@/integrations/supabase/client';

export const seedAnalyticsData = async () => {
  try {
    const { data, error } = await supabase.functions.invoke('analytics-data-seeder');
    if (error) throw error;
    console.log('Analytics data seeded successfully:', data);
    return data;
  } catch (error) {
    console.error('Failed to seed analytics data:', error);
    throw error;
  }
};