import React from 'react';
import { Helmet } from 'react-helmet-async';
import CustomReportBuilder from '@/components/reports/CustomReportBuilder';

const ReportsPage: React.FC = () => {
  return (
    <div className="container mx-auto py-8">
      <Helmet>
        <title>Custom Reports | WorkCentral</title>
        <meta name="description" content="Create and manage custom reports with advanced analytics and automated scheduling" />
      </Helmet>
      
      <CustomReportBuilder />
    </div>
  );
};

export default ReportsPage;