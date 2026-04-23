
import React from 'react';
import { Helmet } from 'react-helmet-async';
import AdminPasswordReset from '@/components/auth/AdminPasswordReset';

const AdminPasswordResetPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Admin Password Reset | WorkCentral</title>
        <meta name="description" content="Emergency admin password reset for WorkCentral super-admin account" />
      </Helmet>
      
      <AdminPasswordReset />
    </>
  );
};

export default AdminPasswordResetPage;
