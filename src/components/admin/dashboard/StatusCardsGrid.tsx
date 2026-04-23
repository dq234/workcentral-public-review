
import React from 'react';
import RecentActivityCard from './RecentActivityCard';
import SystemStatusCard from './SystemStatusCard';

const StatusCardsGrid: React.FC = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <RecentActivityCard />
      <SystemStatusCard />
    </div>
  );
};

export default StatusCardsGrid;
