import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { generateBadgeNumber, generateCheckoutQRCode } from '@/lib/badgeQRGenerator';

export interface VisitorBadgeRecord {
  id: string;
  visitor_id: string;
  workspace_id: string;
  badge_number: string;
  badge_type: string;
  qr_code_url?: string;
  access_areas?: string[];
  valid_from: string;
  valid_until?: string;
  is_active: boolean;
  created_at: string;
}

export function useBadgeGenerator() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);

  /**
   * Generate and issue a visitor badge with QR code
   */
  const generateBadge = async (
    visitorId: string,
    workspaceId: string,
    options?: {
      badgeType?: string;
      accessAreas?: string[];
      validityHours?: number;
      visitorProfileId?: string; // For enhanced system linking
    }
  ): Promise<VisitorBadgeRecord | null> => {
    setIsGenerating(true);
    
    try {
      // Generate badge number
      const badgeNumber = generateBadgeNumber();
      
      // Calculate validity period
      const validFrom = new Date();
      const validUntil = options?.validityHours 
        ? new Date(validFrom.getTime() + options.validityHours * 60 * 60 * 1000)
        : new Date(validFrom.getTime() + 24 * 60 * 60 * 1000); // Default 24 hours
      
      // Create badge record first to get the badge ID
      const { data: badgeData, error: insertError } = await supabase
        .from('visitor_badges')
        .insert({
          visitor_id: visitorId,
          workspace_id: workspaceId,
          badge_number: badgeNumber,
          badge_type: options?.badgeType || 'temporary',
          access_areas: options?.accessAreas || ['lobby'],
          valid_from: validFrom.toISOString(),
          valid_until: validUntil.toISOString(),
          is_active: true,
          visitor_profile_id: options?.visitorProfileId || null
        })
        .select()
        .single();
      
      if (insertError) throw insertError;
      
      // Generate QR code for checkout
      const checkoutQRCode = await generateCheckoutQRCode(
        badgeData.visitor_id,
        badgeData.id,
        {
          source: options?.visitorProfileId ? 'enhanced' : 'reception',
          visitorProfileId: options?.visitorProfileId || undefined,
          tableName: options?.visitorProfileId ? 'visitor_visits' : 'reception_visitors'
        }
      );
      
      // Update badge with QR code URL
      const { data: updatedBadge, error: updateError } = await supabase
        .from('visitor_badges')
        .update({ qr_code_url: checkoutQRCode } as any)
        .eq('id', badgeData.id)
        .select()
        .single();
      
      if (updateError) throw updateError;
      
      console.log('Badge generated successfully:', {
        badgeId: updatedBadge.id,
        badgeNumber,
        visitorId,
        qrCodeGenerated: !!checkoutQRCode
      });
      
      return updatedBadge as VisitorBadgeRecord;
      
    } catch (error) {
      console.error('Error generating badge:', error);
      toast({
        title: 'Badge Generation Failed',
        description: error instanceof Error ? error.message : 'Failed to generate visitor badge',
        variant: 'destructive'
      });
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * Deactivate a badge
   */
  const deactivateBadge = async (badgeId: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('visitor_badges')
        .update({ is_active: false })
        .eq('id', badgeId);
      
      if (error) throw error;
      
      console.log('Badge deactivated:', badgeId);
      return true;
    } catch (error) {
      console.error('Error deactivating badge:', error);
      return false;
    }
  };

  /**
   * Get active badge for a visitor
   */
  const getActiveBadge = async (visitorId: string): Promise<VisitorBadgeRecord | null> => {
    try {
      const { data, error } = await supabase
        .from('visitor_badges')
        .select('*')
        .eq('visitor_id', visitorId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) throw error;
      
      return data as VisitorBadgeRecord | null;
    } catch (error) {
      console.error('Error fetching active badge:', error);
      return null;
    }
  };

  return {
    generateBadge,
    deactivateBadge,
    getActiveBadge,
    isGenerating
  };
}
