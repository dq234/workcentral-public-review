import React from 'react';
import { Helmet } from "react-helmet-async";
import PerformanceOptimizationHub from '@/modules/dashboard/super-admin/components/optimization/PerformanceOptimizationHub';

const PerformanceOptimizationPage: React.FC = () => {
  return (
    <div>
      <Helmet>
        <title>Performance Optimization | Super Admin Dashboard</title>
      </Helmet>
      <PerformanceOptimizationHub />
    </div>
  );
};

export default PerformanceOptimizationPage;