import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ABTestVariant {
  id: string;
  test_name: string;
  variant_name: string;
  page_title?: string;
  page_subtitle?: string;
  cta_text?: string;
  form_fields?: any;
  email_templates?: any;
  traffic_allocation: number;
  is_active: boolean;
}

export const useABTest = (testName?: string) => {
  const [activeVariant, setActiveVariant] = useState<ABTestVariant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (testName) {
      fetchActiveVariant(testName);
    } else {
      setLoading(false);
    }
  }, [testName]);

  const fetchActiveVariant = async (testName: string) => {
    try {
      const { data, error } = await supabase
        .from('ab_test_variants')
        .select('*')
        .eq('test_name', testName)
        .eq('is_active', true)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error;
      }

      setActiveVariant(data || null);
    } catch (error) {
      console.error('Error fetching A/B test variant:', error);
    } finally {
      setLoading(false);
    }
  };

  const trackImpression = async (variantId: string) => {
    try {
      // Get current values and increment
      const { data: current } = await supabase
        .from('ab_test_variants')
        .select('impressions')
        .eq('id', variantId)
        .single();

      if (current) {
        await supabase
          .from('ab_test_variants')
          .update({ impressions: current.impressions + 1 })
          .eq('id', variantId);
      }
    } catch (error) {
      console.error('Error tracking impression:', error);
    }
  };

  const trackConversion = async (variantId: string) => {
    try {
      // Get current values and increment
      const { data: current } = await supabase
        .from('ab_test_variants')
        .select('conversions, impressions')
        .eq('id', variantId)
        .single();

      if (current) {
        const newConversions = current.conversions + 1;
        const newConversionRate = current.impressions > 0 ? (newConversions / current.impressions) * 100 : 0;
        
        await supabase
          .from('ab_test_variants')
          .update({ 
            conversions: newConversions,
            conversion_rate: newConversionRate
          })
          .eq('id', variantId);
      }
    } catch (error) {
      console.error('Error tracking conversion:', error);
    }
  };

  const shouldShowVariant = (trafficAllocation: number): boolean => {
    const random = Math.random() * 100;
    return random <= trafficAllocation;
  };

  // Get content based on A/B test variant or fallback to defaults
  const getContent = (fallbackContent: any) => {
    if (!activeVariant || !shouldShowVariant(activeVariant.traffic_allocation)) {
      return fallbackContent;
    }

    // Track impression when content is shown
    if (activeVariant.id) {
      trackImpression(activeVariant.id);
    }

    return {
      pageTitle: activeVariant.page_title || fallbackContent.pageTitle,
      pageSubtitle: activeVariant.page_subtitle || fallbackContent.pageSubtitle,
      ctaText: activeVariant.cta_text || fallbackContent.ctaText,
      formFields: activeVariant.form_fields || fallbackContent.formFields,
      emailTemplates: activeVariant.email_templates || fallbackContent.emailTemplates,
      variantId: activeVariant.id
    };
  };

  return {
    activeVariant,
    loading,
    getContent,
    trackConversion,
    trackImpression,
    variant: activeVariant
  };
};