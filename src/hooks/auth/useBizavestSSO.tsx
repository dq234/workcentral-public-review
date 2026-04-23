/**
 * Bizavest SSO Integration Hook
 * 
 * SSO Method: OAuth-style redirect flow with JWT token exchange
 * 
 * Flow:
 * 1. User clicks "Continue with Bizavest"
 * 2. Redirect to Bizavest login page with return URL
 * 3. Bizavest authenticates and redirects back with signed token
 * 4. Token is exchanged/verified and session is created
 * 5. Profile is linked with bizavest_user_id and bizavest_org_id
 */

import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Bizavest SSO configuration
// These should be configured as environment variables in production
const BIZAVEST_AUTH_URL = 'https://auth.bizavest.com';
const BIZAVEST_CLIENT_ID = 'member-portal';

export interface BizavestUserClaims {
  sub: string; // Bizavest user ID
  email: string;
  org_id: string; // Bizavest organization ID
  org_name?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  exp: number;
  iat: number;
}

export interface BizavestSSOResult {
  success: boolean;
  error?: string;
  user?: BizavestUserClaims;
}

export const useBizavestSSO = () => {
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Initiates the Bizavest SSO flow by redirecting to Bizavest login
   */
  const signInWithBizavest = async (): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    
    try {
      // Build the return URL for after Bizavest authentication
      const returnUrl = `${window.location.origin}/auth/bizavest-callback`;
      
      // Store current state for CSRF protection
      const state = crypto.randomUUID();
      sessionStorage.setItem('bizavest_sso_state', state);
      
      // Construct the Bizavest OAuth URL
      const authUrl = new URL(`${BIZAVEST_AUTH_URL}/oauth/authorize`);
      authUrl.searchParams.set('client_id', BIZAVEST_CLIENT_ID);
      authUrl.searchParams.set('redirect_uri', returnUrl);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', 'openid profile email org');
      authUrl.searchParams.set('state', state);
      
      // Redirect to Bizavest
      window.location.href = authUrl.toString();
      
      return { success: true };
    } catch (error: any) {
      console.error('Bizavest SSO initiation error:', error);
      toast.error('Failed to initiate Bizavest login');
      setIsLoading(false);
      return { success: false, error: error.message };
    }
  };

  /**
   * Handles the callback from Bizavest after successful authentication
   * Exchanges the authorization code for tokens and links the profile
   */
  const handleBizavestCallback = async (
    code: string,
    state: string
  ): Promise<BizavestSSOResult> => {
    setIsLoading(true);
    
    try {
      // Verify CSRF state
      const storedState = sessionStorage.getItem('bizavest_sso_state');
      if (state !== storedState) {
        throw new Error('Invalid state parameter - possible CSRF attack');
      }
      sessionStorage.removeItem('bizavest_sso_state');
      
      // Exchange code for tokens via edge function
      const { data, error } = await supabase.functions.invoke('bizavest-sso-callback', {
        body: {
          code,
          redirect_uri: `${window.location.origin}/auth/bizavest-callback`
        }
      });
      
      if (error) {
        throw new Error(error.message || 'Failed to exchange authorization code');
      }
      
      if (!data?.success) {
        throw new Error(data?.error || 'Bizavest authentication failed');
      }
      
      // The edge function handles:
      // 1. Token exchange with Bizavest
      // 2. Creating/linking Supabase session
      // 3. Linking bizavest_user_id and bizavest_org_id to profile
      
      toast.success('Successfully signed in with Bizavest');
      
      return {
        success: true,
        user: data.user
      };
    } catch (error: any) {
      console.error('Bizavest callback error:', error);
      toast.error('Bizavest authentication failed', {
        description: error.message
      });
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Links an existing Member Portal profile to a Bizavest account
   * Used when user already has a local account and wants to connect Bizavest
   */
  const linkBizavestAccount = async (
    bizavestUserId: string,
    bizavestOrgId: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('Must be logged in to link Bizavest account');
      }
      
      // Update profile with Bizavest IDs
      const { error } = await supabase
        .from('profiles')
        .update({
          bizavest_user_id: bizavestUserId,
          bizavest_org_id: bizavestOrgId,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);
      
      if (error) {
        throw error;
      }
      
      toast.success('Bizavest account linked successfully');
      return { success: true };
    } catch (error: any) {
      console.error('Bizavest account linking error:', error);
      toast.error('Failed to link Bizavest account');
      return { success: false, error: error.message };
    }
  };

  return {
    signInWithBizavest,
    handleBizavestCallback,
    linkBizavestAccount,
    isLoading
  };
};
