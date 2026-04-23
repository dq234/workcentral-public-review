import React from 'react';
import { Helmet } from "react-helmet-async";
import BulkOperationsHub from '@/components/bulk/BulkOperationsHub';

const BulkOperationsPage: React.FC = () => {
  return (
    <div>
      <Helmet>
        <title>Bulk Operations | Business Hub</title>
        <meta name="description" content="Mass sending, bulk status updates, and batch processing operations" />
      </Helmet>
      <BulkOperationsHub />
    </div>
  );
};

export default BulkOperationsPage;