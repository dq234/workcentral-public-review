/**
 * Hook for fetching coworking locations and pricing
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { 
  CoworkingPassType, 
  CoworkingLocation, 
  CoworkingPricing, 
  CoworkingPackage,
  CoworkingLocationWithPricing,
  CoworkingPriceBreakdown,
  CoworkingAccessSelection
} from '@/types/coworking';

// Fetch all pass types
export function useCoworkingPassTypes() {
  return useQuery({
    queryKey: ['coworking', 'pass-types'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('coworking_pass_types')
        .select('*')
        .eq('is_active', true)
        .order('display_order');
      
      if (error) throw error;
      return data as CoworkingPassType[];
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
  });
}

// Fetch all coworking locations with their pricing
export function useCoworkingLocations() {
  return useQuery({
    queryKey: ['coworking', 'locations'],
    queryFn: async () => {
      // Get locations
      const { data: locations, error: locError } = await supabase
        .from('workspace_locations')
        .select('id, name, slug, address, city, state, country, status, operating_hours, amenities, images')
        .eq('status', 'active')
        .order('name');
      
      if (locError) throw locError;

      // Get pricing for all locations
      const { data: pricing, error: priceError } = await supabase
        .from('coworking_locations_pricing')
        .select(`
          *,
          pass_type:coworking_pass_types(*)
        `)
        .order('base_price');
      
      if (priceError) throw priceError;

      // Map locations with their pricing
      const locationsWithPricing: CoworkingLocationWithPricing[] = (locations || []).map(loc => {
        const locationPricing = (pricing || []).filter(p => p.location_id === loc.id) as unknown as (CoworkingPricing & { pass_type: CoworkingPassType })[];
        const availablePricing = locationPricing.filter(p => p.is_available);
        const lowestPrice = availablePricing.length > 0 
          ? Math.min(...availablePricing.map(p => p.base_price))
          : undefined;

        return {
          ...loc,
          pricing: locationPricing,
          lowestPrice,
          isAvailable: availablePricing.length > 0
        } as CoworkingLocationWithPricing;
      });

      // Sort: available first, then by name
      return locationsWithPricing.sort((a, b) => {
        if (a.isAvailable && !b.isAvailable) return -1;
        if (!a.isAvailable && b.isAvailable) return 1;
        return a.name.localeCompare(b.name);
      });
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

// Fetch pricing for a specific location
export function useLocationPricing(locationId: string | null) {
  return useQuery({
    queryKey: ['coworking', 'pricing', locationId],
    queryFn: async () => {
      if (!locationId) return [];
      
      const { data, error } = await supabase
        .from('coworking_locations_pricing')
        .select(`
          *,
          pass_type:coworking_pass_types(*),
          location:workspace_locations(id, name, slug, city)
        `)
        .eq('location_id', locationId)
        .order('base_price');
      
      if (error) throw error;
      return data as unknown as (CoworkingPricing & { 
        pass_type: CoworkingPassType;
        location: CoworkingLocation;
      })[];
    },
    enabled: !!locationId,
    staleTime: 1000 * 60 * 10,
  });
}

// Fetch available packages
export function useCoworkingPackages() {
  return useQuery({
    queryKey: ['coworking', 'packages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('coworking_packages')
        .select('*')
        .eq('is_active', true)
        .order('price_delta');
      
      if (error) throw error;
      return data as CoworkingPackage[];
    },
    staleTime: 1000 * 60 * 30,
  });
}

// Calculate price breakdown
export function calculatePriceBreakdown(
  pricing: CoworkingPricing[],
  packages: CoworkingPackage[],
  selection: CoworkingAccessSelection
): CoworkingPriceBreakdown | null {
  // Find matching pricing
  const matchingPricing = pricing.find(p => {
    const passType = (p as any).pass_type as CoworkingPassType | undefined;
    return passType?.code === selection.passTypeCode && 
           p.tier === selection.tier &&
           p.location_id === selection.locationId &&
           p.is_available;
  });

  if (!matchingPricing) return null;

  const items: Array<{ label: string; amount: number }> = [];
  
  // Base price
  const passType = (matchingPricing as any).pass_type as CoworkingPassType | undefined;
  const quantity = selection.quantity || 1;
  const basePrice = matchingPricing.base_price * quantity;
  items.push({
    label: passType?.name || 'Access Pass',
    amount: basePrice
  });

  // Add selected packages
  let packagesTotal = 0;
  for (const packageId of selection.packageIds) {
    const pkg = packages.find(p => p.id === packageId);
    if (pkg) {
      packagesTotal += pkg.price_delta;
      items.push({
        label: pkg.name,
        amount: pkg.price_delta
      });
    }
  }

  const subtotal = basePrice + packagesTotal;
  const total = subtotal; // Could add tax/fees here

  return {
    basePrice,
    packagesTotal,
    subtotal,
    total,
    currency: matchingPricing.currency,
    items
  };
}

// Format currency
export function formatNaira(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}
