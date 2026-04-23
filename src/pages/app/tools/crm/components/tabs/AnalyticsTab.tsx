
import React, { useMemo } from 'react';
import AnalyticsDashboard from '../AnalyticsDashboard';
import { Contact, ContactStats, Deal } from '../../types';
import { useActivities } from '../../hooks/useActivities';
import { useDeals } from '../../hooks/useDeals';
import { format } from 'date-fns';

interface AnalyticsTabProps {
  stats: ContactStats;
  contacts: Contact[];
}

const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ stats, contacts }) => {
  const { activities } = useActivities();
  const { deals } = useDeals();
  
  const activitiesByType = useMemo(() => {
    const typeCount: Record<string, number> = {};
    
    (activities || []).forEach(activity => {
      if (typeCount[activity.activity_type]) {
        typeCount[activity.activity_type]++;
      } else {
        typeCount[activity.activity_type] = 1;
      }
    });
    
    return typeCount;
  }, [activities]);
  
  const activitiesByMonth = useMemo(() => {
    const monthData: Record<string, number> = {};
    const sortedData = [];
    
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today);
      d.setMonth(d.getMonth() - i);
      const monthKey = format(d, 'MMM yyyy');
      monthData[monthKey] = 0;
    }
    
    (activities || []).forEach(activity => {
      const date = new Date(activity.created_at);
      const monthKey = format(date, 'MMM yyyy');
      
      if (monthData[monthKey] !== undefined) {
        monthData[monthKey]++;
      }
    });
    
    for (const [month, count] of Object.entries(monthData)) {
      sortedData.push({ month, count });
    }
    
    return sortedData;
  }, [activities]);
  
  const recentActivities = useMemo(() => {
    return (activities || []).slice(0, 5);
  }, [activities]);
  
  return (
    <AnalyticsDashboard 
      stats={stats}
      recentActivities={recentActivities}
      deals={deals || []}
      activitiesByType={activitiesByType}
      activitiesByMonth={activitiesByMonth}
    />
  );
};

export default AnalyticsTab;
