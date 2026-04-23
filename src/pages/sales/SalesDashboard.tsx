import React from 'react';
import { ComprehensiveSalesDashboard } from '@/components/sales/ComprehensiveSalesDashboard';

const SalesDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Sales Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Comprehensive sales management and pipeline tracking
        </p>
      </div>
      
      <ComprehensiveSalesDashboard />
    </div>
  );
};

export default SalesDashboard;