
import { supabase } from '@/integrations/supabase/client';
import { UnifiedService, ServiceType } from '@/types/booking';

export class ServiceRegistry {
  static async getServicesByType(serviceType: ServiceType): Promise<UnifiedService[]> {
    try {
      // Query resource_bookings-compatible services from workspace_services or similar
      // No dedicated services table yet — return empty
      return [];
    } catch (error) {
      console.error('Error fetching services by type:', error);
      return [];
    }
  }

  static async getServiceById(serviceId: string): Promise<UnifiedService | null> {
    const allServices = await this.getAllServices();
    return allServices.find(service => service.id === serviceId) || null;
  }

  static async getAllServices(): Promise<UnifiedService[]> {
    try {
      const allTypes: ServiceType[] = [
        'meeting-room', 
        'training-room', 
        'coworking-space', 
        'office-suite'
      ];
      
      const allServices: UnifiedService[] = [];
      for (const type of allTypes) {
        const services = await this.getServicesByType(type);
        allServices.push(...services);
      }
      
      return allServices;
    } catch (error) {
      console.error('Error fetching all services:', error);
      return [];
    }
  }
}
