
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { getLocationById } from '@/data/locations';

interface CreateVisitorData {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  visitorType: string;
  locationId: string;
}

export const useLocationAwareVisitor = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const createVisitor = useCallback(async (data: CreateVisitorData) => {
    setIsSubmitting(true);
    
    try {
      const location = getLocationById(data.locationId);
      
      if (!location) {
        throw new Error('Invalid location selected');
      }

      const locationContext = {
        locationName: location.name,
        locationCity: location.city,
        locationAddress: location.address,
        operatingHours: location.operatingHours,
        amenities: location.amenities || [],
        contactInfo: location.contactInfo || null
      };

      // Call the database function to create visitor with location context
      const { data: result, error } = await supabase.rpc('create_visitor_with_location', {
        p_first_name: data.firstName,
        p_last_name: data.lastName,
        p_email: data.email,
        p_company: data.company,
        p_visitor_type: data.visitorType,
        p_location_id: data.locationId,
        p_location_context: locationContext
      });

      if (error) {
        console.error('Error creating visitor:', error);
        throw error;
      }

      console.log('Visitor created successfully:', result);
      
      toast({
        title: "Check-in Successful",
        description: `Welcome to ${location.name}! Your visitor ID is: ${result}`,
      });

      return result;
    } catch (error) {
      console.error('Error in createVisitor:', error);
      
      toast({
        title: "Check-in Failed",
        description: "There was an error processing your check-in. Please try again.",
        variant: "destructive"
      });

      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }, [toast]);

  // Memoized function to prevent infinite re-renders when used in useEffect
  const getLocationStats = useCallback(async (locationId: string, dateFrom?: Date, dateTo?: Date) => {
    try {
      const { data, error } = await supabase.rpc('get_location_visitor_stats', {
        p_location_id: locationId,
        p_date_from: dateFrom ? dateFrom.toISOString().split('T')[0] : undefined,
        p_date_to: dateTo ? dateTo.toISOString().split('T')[0] : undefined
      });

      if (error) {
        console.error('Error fetching location stats:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error in getLocationStats:', error);
      throw error;
    }
  }, []);

  return {
    createVisitor,
    getLocationStats,
    isSubmitting
  };
};
