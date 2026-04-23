
import { supabase } from '@/integrations/supabase/client';

export interface ServiceCatalogItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  service_type: string;
  description: string;
  short_description: string;
  features: string[];
  benefits: string[];
  pricing: Record<string, any>;
  images: string[];
  location_id?: string;
  location_name?: string;
  capacity?: number;
  duration_options: string[];
  requirements: string[];
  process_steps: string[];
  included_services: string[];
  metadata: Record<string, any>;
  status: string;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export class ServiceCatalogService {
  static async getServicesByCategory(category: string): Promise<ServiceCatalogItem[]> {
    try {
      // service_catalog table not yet created — return empty
      return [];
    } catch (error) {
      console.error('Error in getServicesByCategory:', error);
      return [];
    }
  }

  static async getServiceBySlug(slug: string): Promise<ServiceCatalogItem | null> {
    try {
      const services = await this.getAllActiveServices();
      return services.find(service => service.slug === slug) || null;
    } catch (error) {
      console.error('Error in getServiceBySlug:', error);
      return null;
    }
  }

  static async getFeaturedServices(): Promise<ServiceCatalogItem[]> {
    try {
      const services = await this.getAllActiveServices();
      return services.filter(service => service.is_featured).slice(0, 6);
    } catch (error) {
      console.error('Error in getFeaturedServices:', error);
      return [];
    }
  }

  static async getAllActiveServices(): Promise<ServiceCatalogItem[]> {
    try {
      // service_catalog table not yet created — return empty
      return [];
    } catch (error) {
      console.error('Error in getAllActiveServices:', error);
      return [];
    }
  }

  static formatPrice(pricing: Record<string, any>, duration: string): string {
    if (!pricing || typeof pricing !== 'object') {
      return 'Contact for pricing';
    }

    const price = pricing[duration];
    const currency = pricing.currency || 'NGN';
    
    if (typeof price === 'number') {
      return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0,
      }).format(price);
    }
    
    return 'Contact for pricing';
  }
}
