import { supabase } from '@/integrations/supabase/client';
import { BusinessSetupBookingRequest, BusinessSetupBookingResponse, BusinessSetupServiceType } from '@/types/business-platform';
import { businessStructurePricing, additionalCACServices } from '@/pages/website/constants/setup/business-setup-pricing';

export class BusinessSetupService {
  static async createBusinessSetupBooking(request: BusinessSetupBookingRequest): Promise<string> {
    try {
      const bookingData = {
        service_id: request.service_id,
        service_name: 'Business Setup Service',
        service_type: request.service_type as string,
        booking_reference: `BS-${Date.now().toString().slice(-6)}`,
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
        start_time: '09:00',
        end_time: '17:00',
        attendees: 1,
        base_amount: request.total_amount,
        total_amount: request.total_amount,
        booking_duration: 'custom',
        location_id: 'main-office',
        location_name: 'Main Office',
        contact_name: request.contact_info.name,
        contact_email: request.contact_info.email,
        contact_phone: request.contact_info.phone,
        booking_metadata: {
          contact_info: request.contact_info,
          urgency_level: request.urgency_level,
          additional_services: request.additional_services,
          special_requirements: request.special_requirements,
          consultation_preferred: request.consultation_preferred,
          timeline: request.timeline,
          cac_fees_breakdown: this.calculateCACFeesBreakdown(request.additional_services)
        } as any,
        status: 'confirmed'
      };

      // Use canonical resource_bookings instead of legacy unified_bookings
      const { data, error } = await supabase
        .from('resource_bookings')
        .insert({
          resource_id: bookingData.service_id || null,
          booking_reference: bookingData.booking_reference,
          start_date: bookingData.start_date,
          end_date: bookingData.end_date,
          start_time: bookingData.start_time,
          end_time: bookingData.end_time,
          duration_type: 'custom',
          duration_value: 1,
          total_amount: bookingData.total_amount,
          status: 'confirmed',
          guest_name: bookingData.contact_name,
          guest_email: bookingData.contact_email,
          guest_phone: bookingData.contact_phone,
          notes: JSON.stringify(bookingData.booking_metadata),
        })
        .select()
        .single();

      if (error) throw error;

      return data.id;
    } catch (error) {
      console.error('Error creating business setup booking:', error);
      throw error;
    }
  }

  static async getAllServices() {
    // Return all available business setup services with updated pricing
    const businessStructures = Object.entries(businessStructurePricing).map(([key, pricing]) => ({
      id: key,
      name: key.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
      description: pricing.description,
      category: 'business-registration',
      price: pricing.basePrice,
      cacFee: pricing.cacFee,
      processingTime: this.getProcessingTime(key),
      requirements: this.getRequirements(key)
    }));

    const additionalServices = Object.entries(additionalCACServices).map(([key, service]) => ({
      id: key,
      name: key.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
      description: service.description,
      category: 'additional-services',
      price: service.basePrice,
      cacFee: service.cacFee,
      processingTime: '1-3 business days'
    }));

    return [...businessStructures, ...additionalServices];
  }

  static async getServicesByCategory(category: string) {
    const allServices = await this.getAllServices();
    return allServices.filter(service => service.category === category);
  }

  static async getUserBookings(userId: string): Promise<BusinessSetupBookingResponse[]> {
    try {
      // Read from canonical resource_bookings
      const { data, error } = await supabase
        .from('resource_bookings')
        .select('*')
        .eq('guest_email', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (data || []).map(booking => {
        const metadata = (() => {
          try {
            return typeof booking.notes === 'string' ? JSON.parse(booking.notes) : {};
          } catch { return {}; }
        })();
        const status = this.mapStatus(booking.status);
        
        return {
          id: booking.id,
          booking_reference: booking.booking_reference,
          status: status,
          service_details: {
            estimated_duration: '2-3 weeks',
            required_documents: ['ID Document', 'Business Plan', 'Address Proof'],
            government_agencies: ['CAC', 'FIRS'],
            compliance_requirements: ['Tax Registration', 'Business Permit']
          },
          booking_details: {
            service_type: (metadata.service_type || 'business-setup') as BusinessSetupServiceType,
            customer_info: metadata.contact_info || {},
            timeline: metadata.timeline || '2-3 weeks',
            additional_services: metadata.additional_services || []
          },
          created_at: booking.created_at,
          updated_at: booking.updated_at,
          next_steps: ['Document Collection', 'Government Filing', 'Compliance Setup'],
          estimated_completion: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        };
      });
    } catch (error) {
      console.error('Error fetching business setup bookings:', error);
      return [];
    }
  }

  private static calculateCACFeesBreakdown(additionalServices: string[]) {
    const breakdown = {
      totalCACFees: 0,
      totalServiceFees: 0,
      totalMargin: 0,
      services: [] as any[]
    };

    additionalServices.forEach(serviceId => {
      const service = businessStructurePricing[serviceId] || additionalCACServices[serviceId];
      if (service) {
        const cacFee = service.cacFee || 0;
        const serviceFee = service.basePrice;
        const margin = serviceFee - cacFee;

        breakdown.totalCACFees += cacFee;
        breakdown.totalServiceFees += serviceFee;
        breakdown.totalMargin += margin;

        breakdown.services.push({
          id: serviceId,
          name: serviceId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
          cacFee,
          serviceFee,
          margin
        });
      }
    });

    return breakdown;
  }

  private static getProcessingTime(serviceType: string): string {
    const processingTimes: Record<string, string> = {
      'business-name': '1-3 business days',
      'limited-company': '7-14 business days',
      'public-company': '14-21 business days',
      'incorporated-trustees': '7-14 business days',
      'limited-partnership': '5-10 business days',
      'limited-liability-partnership': '5-10 business days'
    };
    return processingTimes[serviceType] || '5-10 business days';
  }

  private static getRequirements(serviceType: string): string[] {
    const requirements: Record<string, string[]> = {
      'business-name': [
        'Valid ID (National ID, Driver\'s License, or International Passport)',
        'Passport photograph',
        'Proof of address',
        'Age declaration (if applicable)'
      ],
      'limited-company': [
        'Memorandum and Articles of Association',
        'Form CAC 1.1 (Application form)',
        'Evidence of payment of registration fees',
        'Statement of share capital and return of allotment',
        'Particulars of directors',
        'Consent of directors'
      ],
      'public-company': [
        'Memorandum and Articles of Association',
        'Form CAC 1.1 (Application form)',
        'Evidence of payment of registration fees',
        'Statement of share capital and return of allotment',
        'Particulars of directors (minimum 3)',
        'Company secretary appointment',
        'Prospectus (if issuing shares to public)'
      ],
      'incorporated-trustees': [
        'Constitution of the organization',
        'List of trustees (minimum 2)',
        'Evidence of aims and objectives',
        'Form IT 1 (Application form)',
        'Evidence of payment of fees',
        'Consent of trustees'
      ],
      'limited-partnership': [
        'Partnership agreement',
        'Form LP 1 (Application form)',
        'Evidence of payment of fees',
        'Particulars of general and limited partners',
        'Statement of contribution'
      ],
      'limited-liability-partnership': [
        'LLP agreement',
        'Form LLP 1 (Application form)',
        'Evidence of payment of fees',
        'Particulars of partners',
        'Statement of contribution'
      ]
    };
    return requirements[serviceType] || ['Basic identification and registration documents'];
  }

  private static mapStatus(status: string): 'confirmed' | 'completed' | 'cancelled' | 'in-progress' {
    const statusMap: Record<string, 'confirmed' | 'completed' | 'cancelled' | 'in-progress'> = {
      'confirmed': 'confirmed',
      'pending': 'confirmed', // Map pending to confirmed to match the allowed types
      'cancelled': 'cancelled',
      'in-progress': 'in-progress',
      'completed': 'completed'
    };
    return statusMap[status] || 'confirmed';
  }
}
