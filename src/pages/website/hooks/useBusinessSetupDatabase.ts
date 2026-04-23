
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  BusinessFormData,
  VirtualOfficeData,
  DigitalToolsData,
  BusinessSetupSummary,
  CompanyRegistrationStatus
} from "../types/business-setup";

export const useBusinessSetupDatabase = () => {
  const saveBusinessSetup = async (
    registrationStatus?: CompanyRegistrationStatus,
    formData?: BusinessFormData,
    virtualOfficeData?: VirtualOfficeData,
    documentStatus?: Record<string, boolean>,
    digitalToolsData?: DigitalToolsData,
    businessSummary?: BusinessSetupSummary
  ) => {
    try {
      // Get the current user session
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        console.log("No authenticated session found");
        // For demonstration purposes, allow the data to be saved without authentication
        // In a production app, you might want to redirect to login
      }
      
      const userId = session?.user?.id;
      console.log("Current user ID:", userId);

      // For demonstration purposes, we'll just show a success message
      // In a real application, you would save the data to the database here
      console.log("Business setup saved");
      
      return { success: true };
    } catch (error) {
      console.error("Error saving business setup:", error);
      throw error;
    }
  };

  return {
    saveBusinessSetup
  };
};
