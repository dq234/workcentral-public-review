
import { DashboardServices, ServiceCounts, ServiceHealth } from "../types/dashboardTypes";

/**
 * Calculates the service counts from the dashboard services data
 */
export const calculateServiceCounts = (services: DashboardServices): ServiceCounts => {
  const counts = {
    virtualOffice: services.virtualOffice?.length || 0,
    businessSetups: services.businessSetups?.length || 0,
    physicalOffice: services.physicalOffice?.length || 0,
    digitalTools: services.digitalTools?.length || 0,
    recruitment: services.recruitment?.length || 0,
    training: services.training?.length || 0
  };
  
  // Add a total property for convenience
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  
  return {
    ...counts,
    total
  };
};

/**
 * Calculates service health metrics based on statuses
 */
export const calculateServiceHealth = (services: DashboardServices): ServiceHealth => {
  let total = 0;
  let active = 0;
  let pending = 0;
  let issues = 0;
  
  // Count services by status
  Object.entries(services).forEach(([key, serviceArray]) => {
    if (key === 'loading' || !Array.isArray(serviceArray)) return;
    
    serviceArray.forEach(service => {
      if (!service) return;
      total++;
      
      if (service.status === 'active' || service.status === 'completed') {
        active++;
      } else if (service.status === 'pending' || service.status === 'in_progress') {
        pending++;
      } else if (service.status === 'issue' || service.status === 'error') {
        issues++;
      }
    });
  });
  
  // Calculate health percentage (active services / total services)
  const healthPercentage = total > 0 ? (active / total) * 100 : 100;
  
  return {
    total,
    active,
    pending,
    issues,
    healthPercentage
  };
};

/**
 * Get CSS color class based on health percentage
 */
export const getHealthColorClass = (percentage: number): string => {
  if (percentage >= 90) return 'text-green-500';
  if (percentage >= 70) return 'text-yellow-500';
  return 'text-red-500';
};

/**
 * Format large numbers for display
 */
export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

/**
 * Format currency for display
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};
