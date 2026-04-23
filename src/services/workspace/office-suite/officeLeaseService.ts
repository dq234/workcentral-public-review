
import { supabase } from '@/integrations/supabase/client';
import { OfficeLease } from '@/types/workspace';

export const fetchOfficeLeases = async (userId: string): Promise<OfficeLease[]> => {
  try {
    console.log('Fetching office leases for user:', userId);
    
    const { data, error } = await supabase
      .from('office_leases')
      .select(`
        *,
        office_suites (
          id,
          suite_number,
          size_sqft,
          capacity,
          price_monthly,
          location_id,
          location_name,
          amenities,
          features
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching office leases:', error);
      return [];
    }

    return data?.map(lease => ({
      id: lease.id,
      office_id: lease.suite_id || lease.id,
      user_id: lease.user_id,
      start_date: lease.start_date,
      end_date: lease.end_date,
      monthly_rate: lease.monthly_amount,
      monthly_amount: lease.monthly_amount,
      payment_frequency: lease.payment_frequency || 'monthly',
      status: lease.status,
      lease_terms: lease.lease_term || 'Standard lease terms',
    suite: lease.office_suites ? {
        id: lease.office_suites.id,
        name: `Suite ${lease.office_suites.suite_number}`,
        suite_number: lease.office_suites.suite_number,
        size: `${lease.office_suites.size_sqft} sq ft`,
        size_sqft: lease.office_suites.size_sqft,
        capacity: lease.office_suites.capacity,
        price_monthly: lease.office_suites.price_monthly,
        // Pricing derived via canonical policy (5% quarterly, 10% annual discounts)
        // Source: private_office_pricing_policy DB table / src/config/privateOfficePricingPolicy.ts
        price_quarterly: Math.round((lease.office_suites.price_monthly * 3) * (1 - 0.05)),
        price_yearly: Math.round((lease.office_suites.price_monthly * 12) * (1 - 0.10)),
        description: '',
        location: lease.office_suites.location_name,
        location_id: lease.office_suites.location_id,
        location_name: lease.office_suites.location_name,
        status: 'available',
        features: lease.office_suites.features || [],
        amenities: lease.office_suites.amenities || [],
        images: [],
        floor_plan_url: '',
        availability_date: ''
      } : undefined
    })) || [];
  } catch (error) {
    console.error('Error in fetchOfficeLeases:', error);
    return [];
  }
};

export const fetchUserLeases = async (userId: string): Promise<OfficeLease[]> => {
  return fetchOfficeLeases(userId);
};

export const createLease = async (leaseData: Omit<OfficeLease, 'id'>): Promise<OfficeLease | null> => {
  try {
    console.log('Creating office lease:', leaseData);

    const { data, error } = await supabase
      .from('office_leases')
      .insert({
        user_id: leaseData.user_id,
        suite_id: leaseData.office_id,
        start_date: leaseData.start_date,
        end_date: leaseData.end_date,
        monthly_amount: leaseData.monthly_amount,
        payment_frequency: leaseData.payment_frequency,
        status: leaseData.status,
        lease_term: leaseData.lease_terms
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating office lease:', error);
      return null;
    }

    return {
      id: data.id,
      office_id: data.suite_id,
      user_id: data.user_id,
      start_date: data.start_date,
      end_date: data.end_date,
      monthly_rate: data.monthly_amount,
      monthly_amount: data.monthly_amount,
      payment_frequency: data.payment_frequency,
      status: data.status,
      lease_terms: data.lease_term
    };
  } catch (error) {
    console.error('Error in createLease:', error);
    return null;
  }
};

export const updateLeaseStatus = async (leaseId: string, status: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('office_leases')
      .update({ status })
      .eq('id', leaseId);

    if (error) {
      console.error('Error updating lease status:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in updateLeaseStatus:', error);
    return false;
  }
};

export const cancelLease = async (leaseId: string): Promise<boolean> => {
  try {
    return await updateLeaseStatus(leaseId, 'cancelled');
  } catch (error) {
    console.error('Error in cancelLease:', error);
    return false;
  }
};

export const calculateLeaseAmount = (leaseData: Omit<OfficeLease, 'id'>): number => {
  const monthlyRate = leaseData.monthly_rate;
  
  switch (leaseData.payment_frequency) {
    case 'daily':
      return monthlyRate / 30; // Approximate daily rate
    case 'weekly':
      return monthlyRate / 4; // Approximate weekly rate
    case 'monthly':
      return monthlyRate;
    case 'quarterly':
      return monthlyRate * 3;
    case 'yearly':
      return monthlyRate * 12;
    default:
      return monthlyRate;
  }
};

export const getLeaseStatusColor = (status: string): string => {
  switch (status) {
    case 'active':
      return 'text-green-600 bg-green-100';
    case 'pending':
      return 'text-yellow-600 bg-yellow-100';
    case 'cancelled':
      return 'text-red-600 bg-red-100';
    case 'expired':
      return 'text-gray-600 bg-gray-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

export const getLeaseStatusText = (status: string): string => {
  switch (status) {
    case 'active':
      return 'Active';
    case 'pending':
      return 'Pending';
    case 'cancelled':
      return 'Cancelled';
    case 'expired':
      return 'Expired';
    default:
      return 'Unknown';
  }
};

export const getRemainingLeaseDays = (endDate: string): number => {
  const end = new Date(endDate);
  const now = new Date();
  const diffTime = end.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
};
