
import { useEffect, useCallback } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const useTourPersistence = (
  completedTours: string[],
  setCompletedTours: React.Dispatch<React.SetStateAction<string[]>>
) => {
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const loadCompletedTours = async () => {
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('completed_tours')
            .eq('id', user.id)
            .single();
            
          if (error) {
            console.error('Error loading completed tours:', error);
            return;
          }
          
          if (data && data.completed_tours) {
            setCompletedTours(data.completed_tours);
          }
        } catch (error) {
          console.error('Error in loading completed tours:', error);
        }
      };
      
      loadCompletedTours();
    }
  }, [user, setCompletedTours]);

  const markTourAsCompleted = useCallback(async (tourId: string) => {
    if (!user) return;
    
    try {
      if (!completedTours.includes(tourId)) {
        const updatedCompletedTours = [...completedTours, tourId];
        setCompletedTours(updatedCompletedTours);
        
        await supabase
          .from('profiles')
          .update({
            completed_tours: updatedCompletedTours
          })
          .eq('id', user.id);
      }
    } catch (error) {
      console.error('Error marking tour as completed:', error);
    }
  }, [user, completedTours, setCompletedTours]);

  return { markTourAsCompleted };
};
