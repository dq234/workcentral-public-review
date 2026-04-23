
import { supabase } from "@/integrations/supabase/client";

export async function trackPageView(path: string) {
  const userId = (await supabase.auth.getUser()).data.user?.id;
  
  try {
    await supabase
      .from("analytics_events")
      .insert({
        event_type: 'page_view',
        event_data: {
          path,
          timestamp: new Date().toISOString(),
          user_id: userId
        }
      });
  } catch (error) {
    console.error('Error tracking page view:', error);
  }
}
