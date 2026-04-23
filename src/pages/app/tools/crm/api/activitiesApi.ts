
import { supabase } from "@/integrations/supabase/client";
import { ContactActivity, ActivityType } from "../types";

/**
 * Fetches activities for a specific contact
 */
export const fetchContactActivities = async (userId: string, contactId?: string) => {
  let query = supabase
    .from('contact_activities')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (contactId) {
    query = query.eq('contact_id', contactId);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching contact activities:', error);
    throw error;
  }
  
  // Transform database data to match our interface
  const transformedData = data?.map(activity => ({
    ...activity,
    action: activity.activity_type,
    date: activity.created_at,
    type: activity.activity_type as ActivityType
  })) || [];
  
  return transformedData as ContactActivity[];
};

/**
 * Adds a new activity for a contact
 */
export const addActivity = async (userId: string, activity: Omit<ContactActivity, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
  const { data, error } = await supabase
    .from('contact_activities')
    .insert([
      { 
        user_id: userId,
        contact_id: activity.contact_id,
        activity_type: activity.type,
        subject: activity.subject || activity.action,
        details: activity.details,
        scheduled_at: activity.scheduled_at
      }
    ])
    .select()
    .single();
  
  if (error) {
    console.error('Error adding activity:', error);
    throw error;
  }
  
  // Transform response to match our interface
  const transformedData = {
    ...data,
    action: data.activity_type,
    date: data.created_at,
    type: data.activity_type as ActivityType
  };
  
  return transformedData as ContactActivity;
};

/**
 * Updates an existing activity
 */
export const updateActivity = async (activityId: string, activity: Partial<ContactActivity>) => {
  const { data, error } = await supabase
    .from('contact_activities')
    .update({
      activity_type: activity.type,
      subject: activity.subject,
      details: activity.details,
      scheduled_at: activity.scheduled_at,
      updated_at: new Date().toISOString()
    })
    .eq('id', activityId)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating activity:', error);
    throw error;
  }
  
  // Transform response to match our interface
  const transformedData = {
    ...data,
    action: data.activity_type,
    date: data.created_at,
    type: data.activity_type as ActivityType
  };
  
  return transformedData as ContactActivity;
};

/**
 * Marks an activity as completed
 */
export const completeActivity = async (activityId: string) => {
  const { data, error } = await supabase
    .from('contact_activities')
    .update({
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq('id', activityId)
    .select()
    .single();
  
  if (error) {
    console.error('Error completing activity:', error);
    throw error;
  }
  
  // Transform response to match our interface
  const transformedData = {
    ...data,
    action: data.activity_type,
    date: data.created_at,
    type: data.activity_type as ActivityType
  };
  
  return transformedData as ContactActivity;
};

/**
 * Deletes an activity
 */
export const deleteActivity = async (activityId: string) => {
  const { error } = await supabase
    .from('contact_activities')
    .delete()
    .eq('id', activityId);
  
  if (error) {
    console.error('Error deleting activity:', error);
    throw error;
  }
  
  return activityId;
};
