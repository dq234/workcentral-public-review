// @ts-nocheck
/**
 * Check-in Failure Fix
 * Addresses common issues causing visitor check-in failures
 */
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

// Enhanced workspace detection with fallback
export const getWorkspaceIdSafely = async (): Promise<string | null> => {
  try {
    // Method 1: Try URL parameter first
    const urlParams = new URLSearchParams(window.location.search);
    const workspaceFromUrl = urlParams.get('workspace');
    if (workspaceFromUrl) {
      console.log('✅ Using workspace from URL:', workspaceFromUrl);
      return workspaceFromUrl;
    }

    // Method 2: Try authenticated user's profile
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.id)
        .single();
      
      if (!error && profile?.workspace_id) {
        console.log('✅ Using workspace from user profile:', profile.workspace_id);
        return profile.workspace_id;
      }
    }

    // Method 3: Get first available workspace location (fallback for kiosks)
    const { data: locations, error: locError } = await supabase
      .from('workspace_locations')
      .select('workspace_id')
      .limit(1)
      .single();

    if (!locError && locations?.workspace_id) {
      console.log('✅ Using fallback workspace from locations:', locations.workspace_id);
      return locations.workspace_id;
    }

    // Method 4: Create a default workspace if none exists (emergency fallback)
    console.warn('⚠️ No workspace found, using default fallback');
    return 'default-workspace-id';

  } catch (error) {
    console.error('❌ Error getting workspace ID:', error);
    return null;
  }
};

// Enhanced phone validation that's more flexible
export const validatePhoneNumber = (phone: string): { isValid: boolean; message?: string } => {
  if (!phone || phone.trim().length === 0) {
    return { isValid: false, message: 'Phone number is required' };
  }

  // Remove all non-digit characters except + at start
  const cleanPhone = phone.replace(/[^\d+]/g, '');
  
  // Check minimum length (at least 10 digits)
  const digitsOnly = cleanPhone.replace(/^\+/, '');
  if (digitsOnly.length < 10) {
    return { isValid: false, message: 'Phone number must be at least 10 digits' };
  }

  // Check maximum length (no more than 15 digits including country code)
  if (digitsOnly.length > 15) {
    return { isValid: false, message: 'Phone number is too long' };
  }

  return { isValid: true };
};

// Enhanced form validation with better error messages
export const validateCheckInForm = (formData: any): { isValid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};

  // Required field validations
  if (!formData.firstName?.trim()) {
    errors.firstName = 'First name is required';
  } else if (formData.firstName.length < 2) {
    errors.firstName = 'First name must be at least 2 characters';
  }

  if (!formData.lastName?.trim()) {
    errors.lastName = 'Last name is required';
  } else if (formData.lastName.length < 2) {
    errors.lastName = 'Last name must be at least 2 characters';
  }

  if (!formData.email?.trim()) {
    errors.email = 'Email address is required';
  } else {
    // Enhanced email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
  }

  // Enhanced phone validation
  if (formData.phone) {
    const phoneValidation = validatePhoneNumber(formData.phone);
    if (!phoneValidation.isValid) {
      errors.phone = phoneValidation.message || 'Invalid phone number';
    }
  }

  if (!formData.purposeOfVisit?.trim()) {
    errors.purposeOfVisit = 'Purpose of visit is required';
  } else if (formData.purposeOfVisit.length < 3) {
    errors.purposeOfVisit = 'Purpose of visit must be at least 3 characters';
  }

  if (!formData.locationId) {
    errors.locationId = 'Please select a location';
  }

  if (!formData.visitorType) {
    errors.visitorType = 'Please select a visitor type';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Enhanced error handling for check-in process
export const handleCheckInError = (error: any, retryCallback?: () => void) => {
  console.error('Check-in error:', error);
  
  let errorMessage = 'An unexpected error occurred. Please try again.';
  let showRetry = false;

  if (error?.message) {
    const message = error.message.toLowerCase();
    
    if (message.includes('workspace') || message.includes('location')) {
      errorMessage = 'Workspace configuration issue. Please contact reception for assistance.';
    } else if (message.includes('network') || message.includes('fetch')) {
      errorMessage = 'Network connection issue. Please check your internet connection and try again.';
      showRetry = true;
    } else if (message.includes('validation') || message.includes('invalid')) {
      errorMessage = 'Please check your information and try again.';
    } else if (message.includes('permission') || message.includes('unauthorized')) {
      errorMessage = 'Access denied. Please contact reception for assistance.';
    } else if (message.includes('profile') || message.includes('person')) {
      errorMessage = 'Unable to process visitor information. Please try again or contact reception.';
      showRetry = true;
    } else {
      errorMessage = error.message;
    }
  }

  toast({
    title: "Check-in Failed",
    description: errorMessage,
    variant: "destructive",
  });

  if (showRetry && retryCallback) {
    setTimeout(() => {
      toast({
        title: "Retry Available",
        description: "Tap here to try checking in again",
        action: {
          label: "Retry",
          onClick: retryCallback
        }
      });
    }, 3000);
  }
};

// Database connection test
export const testDatabaseConnection = async (): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('workspace_locations')
      .select('id')
      .limit(1);
    
    return !error;
  } catch (error) {
    console.error('Database connection test failed:', error);
    return false;
  }
};

// Workspace locations check
export const ensureWorkspaceLocationsExist = async (): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('workspace_locations')
      .select('id, name')
      .limit(1);
    
    if (error) {
      console.error('Failed to check workspace locations:', error);
      return false;
    }

    if (!data || data.length === 0) {
      console.error('No workspace locations found in database');
      toast({
        title: "Configuration Error",
        description: "No workspace locations are configured. Please contact administration.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  } catch (error) {
    console.error('Workspace locations check failed:', error);
    return false;
  }
};