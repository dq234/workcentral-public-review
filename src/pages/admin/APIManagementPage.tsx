
import React from 'react';
import { Helmet } from "react-helmet-async";
import APIManagement from '@/components/admin/api/APIManagement';

const APIManagementPage: React.FC = () => {
  return (
    <div>
      <Helmet>
        <title>API Management | Admin Dashboard</title>
      </Helmet>
      <APIManagement />
    </div>
  );
};

export default APIManagementPage;
