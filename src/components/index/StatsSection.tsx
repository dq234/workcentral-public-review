
import React from 'react';
import StatCard from './StatCard';
import { Users, BarChart3, Globe, Shield } from 'lucide-react';

const StatsSection = () => {
  return (
    <div className="grid gap-6 md:grid-cols-4">
      <StatCard
        icon={<Users className="h-5 w-5" />}
        label="Team Members"
        value="0"
        trend="+0% this month"
        delay={100}
      />
      <StatCard
        icon={<BarChart3 className="h-5 w-5" />}
        label="Active Projects"
        value="0"
        trend="View all"
        delay={200}
      />
      <StatCard
        icon={<Globe className="h-5 w-5" />}
        label="Global Reach"
        value="0"
        trend="Countries"
        delay={300}
      />
      <StatCard
        icon={<Shield className="h-5 w-5" />}
        label="Security Score"
        value="A+"
        trend="Protected"
        delay={400}
      />
    </div>
  );
};

export default StatsSection;
