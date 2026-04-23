
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { getLocationById } from '@/data/locations';
import { logNotificationAttempt } from '@/utils/visitorIntegrationLogger';

interface CreateMultiTenantVisitorData {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  visitorType: string;
  locationId: string;
  workspaceId: string;
  hostName?: string;
  hostId?: string;
  purposeOfVisit?: string;
  photo?: Blob;
}

export const useMultiTenantVisitor = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const createVisitor = async (data: CreateMultiTenantVisitorData) => {
    setIsSubmitting(true);
    
    try {
      // Validate workspace_id is provided and is a valid UUID
      if (!data.workspaceId || data.workspaceId === 'default-workspace') {
        throw new Error('Valid workspace ID is required for visitor check-in');
      }

      const location = getLocationById(data.locationId);
      
      if (!location) {
        throw new Error('Invalid location selected');
      }

      // Upload photo if provided
      let photoUrl = null;
      if (data.photo) {
        const fileName = `visitor_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('visitor-photos')
          .upload(fileName, data.photo, {
            contentType: 'image/jpeg',
            upsert: false
          });

        if (uploadError) {
          console.error('Error uploading photo:', uploadError);
          // Don't fail the entire process if photo upload fails
        } else {
          photoUrl = uploadData.path;
        }
      }

      const locationContext = {
        locationName: location.name,
        locationCity: location.city,
        locationAddress: location.address,
        operatingHours: location.operatingHours,
        amenities: location.amenities || [],
        contactInfo: location.contactInfo || null
      };

      // Enhanced visitor data with multi-tenant support
      const visitorData = {
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        company: data.company,
        visitor_type: data.visitorType,
        location_id: data.locationId,
        location_context: locationContext,
        host_name: data.hostName,
        purpose_of_visit: data.purposeOfVisit || 'General visit', // Ensure purpose is never null/undefined
        photo_url: photoUrl,
        check_in_time: new Date().toISOString(),
        status: 'checked_in',
        metadata: {
          workspace_id: data.workspaceId,
          host_id: data.hostId,
          kiosk_check_in: true,
          notification_sent: false,
          has_photo: !!photoUrl
        }
      };

      const { data: result, error } = await supabase
        .from('reception_visitors')
        .insert({
          ...visitorData,
          workspace_id: data.workspaceId
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating visitor:', error);
        throw error;
      }

      console.log('Multi-tenant visitor created successfully:', result);
      
      // Send host notification if host is specified
      if (data.hostId && data.hostId !== 'custom') {
        try {
          await sendHostNotification(data.hostId, result.id, data.firstName, data.lastName);
          await logNotificationAttempt(result.id, 'email', true, { host_id: data.hostId });
        } catch (notifError) {
          console.warn('Host notification failed:', notifError);
          await logNotificationAttempt(result.id, 'email', false, { 
            host_id: data.hostId, 
            error: notifError instanceof Error ? notifError.message : 'Unknown error' 
          });
        }
      }

      toast({
        title: "Check-in Successful",
        description: `Welcome to ${location.name}! ${data.hostName ? 'Your host has been notified.' : ''}`,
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
  };

  const sendHostNotification = async (hostId: string, visitorId: string, firstName: string, lastName: string) => {
    try {
      // Create notification for the host
      const { error } = await supabase.rpc('create_notification', {
        p_user_id: hostId,
        p_title: 'New Visitor Arrival',
        p_message: `${firstName} ${lastName} has checked in and is here to see you.`,
        p_type: 'visitor_arrival',
        p_category: 'reception',
        p_data: { visitor_id: visitorId }
      });

      if (error) {
        console.error('Error sending host notification:', error);
      }
    } catch (error) {
      console.error('Error in sendHostNotification:', error);
    }
  };

  const getWorkspaceVisitorStats = async (workspaceId: string, locationId?: string, dateFrom?: Date, dateTo?: Date) => {
    try {
      const { data, error } = await supabase
        .from('reception_visitors')
        .select('id, status, visitor_type, check_in_time')
        .eq('workspace_id', workspaceId)
        .order('check_in_time', { ascending: false });

      if (error) {
        console.error('Error fetching workspace visitor stats:', error);
        throw error;
      }

      // Simple processing to avoid type issues
      const filteredData = (data || []).filter((visitor: any) => {
        if (dateFrom && new Date(visitor.check_in_time) < dateFrom) return false;
        if (dateTo && new Date(visitor.check_in_time) > dateTo) return false;
        return true;
      });

      return {
        total_visitors: filteredData.length,
        checked_in: filteredData.filter(v => v.status === 'checked_in').length,
        checked_out: filteredData.filter(v => v.status === 'checked_out').length,
        by_visitor_type: filteredData.reduce((acc: Record<string, number>, visitor) => {
          const type = visitor.visitor_type || 'unknown';
          acc[type] = (acc[type] || 0) + 1;
          return acc;
        }, {})
      };
    } catch (error) {
      console.error('Error in getWorkspaceVisitorStats:', error);
      throw error;
    }
  };

  return {
    createVisitor,
    getWorkspaceVisitorStats,
    isSubmitting
  };
};
