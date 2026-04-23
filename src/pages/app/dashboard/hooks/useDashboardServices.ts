
import { useState, useEffect } from 'react';
import { ServiceCounts, DashboardServices, DashboardAnalytics, ServiceHealth } from '../types/dashboardTypes';

export const useDashboardServices = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock data - replace with actual API calls
  const serviceCounts: ServiceCounts = {
    virtualOffice: 2,
    businessSetups: 1,
    physicalOffice: 0,
    digitalTools: 3,
    recruitment: 0,
    training: 1,
    total: 7
  };

  const services: DashboardServices = {
    virtualOffice: [],
    businessSetups: [],
    physicalOffice: [],
    digitalTools: [],
    recruitment: [],
    training: [],
    loading: false
  };

  const analytics: DashboardAnalytics = {
    serviceData: [
      { name: 'Virtual Office', count: 2 },
      { name: 'Business Setup', count: 1 },
      { name: 'Digital Tools', count: 3 },
      { name: 'Training', count: 1 }
    ],
    activities: [
      {
        id: '1',
        action: 'Virtual office service activated',
        timestamp: new Date().toISOString(),
        service: 'Virtual Office',
        icon: 'building'
      },
      {
        id: '2',
        action: 'Business registration started',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        service: 'Business Setup',
        icon: 'file'
      }
    ],
    billingInfo: {
      nextPayment: {
        amount: 150,
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        service: 'Virtual Office'
      },
      recentInvoices: []
    }
  };

  const serviceHealth: ServiceHealth = {
    total: 7,
    active: 6,
    pending: 1,
    issues: 0,
    healthPercentage: 86
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return {
    activeTab,
    services,
    serviceCounts,
    analytics,
    serviceHealth,
    isLoading,
    error,
    handleTabChange
  };
};
