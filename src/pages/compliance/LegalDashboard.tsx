import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ComprehensiveLegalDashboard } from '@/components/legal/ComprehensiveLegalDashboard';

const LegalDashboard: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Legal & Compliance Dashboard | WorkCentral</title>
        <meta name="description" content="Comprehensive legal and compliance management dashboard" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Legal & Compliance</h1>
          <p className="text-muted-foreground mt-2">
            Contract management, regulatory compliance, and legal risk assessment
          </p>
        </div>
        
        <ComprehensiveLegalDashboard />
      </div>
    </>
  );
};

export default LegalDashboard;