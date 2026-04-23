
import { ServiceType } from '@/types/booking';
import { BusinessSetupService } from '@/services/business-setup/BusinessSetupService';
import { VirtualOfficeService } from '@/services/workspace/virtualOffice/VirtualOfficeService';

export interface ServiceRegistry {
  [key: string]: {
    name: string;
    description: string;
    getAvailableOptions: () => Promise<any[]>;
    createBooking: (data: any) => Promise<string>;
    category: 'workspace' | 'business-services' | 'virtual-office';
  };
}

export const unifiedServiceRegistry: ServiceRegistry = {
  'meeting-room': {
    name: 'Meeting Rooms',
    description: 'Professional meeting spaces with modern amenities',
    getAvailableOptions: async () => {
      // Implementation for meeting room options
      return [];
    },
    createBooking: async (data) => {
      // Implementation for meeting room booking
      return 'booking-id';
    },
    category: 'workspace'
  },
  'training-room': {
    name: 'Training Rooms',
    description: 'Spacious rooms equipped for training and workshops',
    getAvailableOptions: async () => {
      // Implementation for training room options
      return [];
    },
    createBooking: async (data) => {
      // Implementation for training room booking
      return 'booking-id';
    },
    category: 'workspace'
  },
  'coworking-space': {
    name: 'Coworking Spaces',
    description: 'Flexible workspace for individuals and teams',
    getAvailableOptions: async () => {
      // Implementation for coworking space options
      return [];
    },
    createBooking: async (data) => {
      // Implementation for coworking space booking
      return 'booking-id';
    },
    category: 'workspace'
  },
  'office-suite': {
    name: 'Office Suites',
    description: 'Private office spaces for teams and companies',
    getAvailableOptions: async () => {
      // Implementation for office suite options
      return [];
    },
    createBooking: async (data) => {
      // Implementation for office suite booking
      return 'booking-id';
    },
    category: 'workspace'
  },
  'private-office': {
    name: 'Private Offices',
    description: 'Dedicated private office spaces',
    getAvailableOptions: async () => {
      // Implementation for private office options
      return [];
    },
    createBooking: async (data) => {
      // Implementation for private office booking
      return 'booking-id';
    },
    category: 'workspace'
  },
  'business-setup': {
    name: 'Business Setup Services',
    description: 'Comprehensive business registration and setup services',
    getAvailableOptions: async () => {
      return await BusinessSetupService.getAllServices();
    },
    createBooking: async (data) => {
      return await BusinessSetupService.createBusinessSetupBooking(data);
    },
    category: 'business-services'
  },
  'virtual-office': {
    name: 'Virtual Office Services',
    description: 'Professional business address and virtual office solutions',
    getAvailableOptions: async () => {
      return await VirtualOfficeService.getAvailablePlans();
    },
    createBooking: async (data) => {
      return await VirtualOfficeService.createBooking(data);
    },
    category: 'virtual-office'
  }
};

export class UnifiedServiceRegistry {
  static getServiceInfo(serviceType: ServiceType | string) {
    return unifiedServiceRegistry[serviceType];
  }

  static async getAvailableServices(category?: string) {
    const services = Object.entries(unifiedServiceRegistry);
    
    if (category) {
      return services.filter(([_, service]) => service.category === category);
    }
    
    return services;
  }

  static async getAllServices() {
    return Object.entries(unifiedServiceRegistry).map(([key, service]) => ({
      id: key,
      name: service.name,
      description: service.description,
      category: service.category
    }));
  }

  static async getServiceOptions(serviceType: ServiceType | string) {
    const service = this.getServiceInfo(serviceType);
    if (!service) {
      throw new Error(`Service type ${serviceType} not found`);
    }
    
    return await service.getAvailableOptions();
  }

  static async createServiceBooking(serviceType: ServiceType | string, bookingData: any) {
    const service = this.getServiceInfo(serviceType);
    if (!service) {
      throw new Error(`Service type ${serviceType} not found`);
    }
    
    return await service.createBooking(bookingData);
  }
}
