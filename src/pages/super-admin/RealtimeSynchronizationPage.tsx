import React from 'react';
import { Helmet } from "react-helmet-async";
import RealtimeSynchronizationHub from '@/modules/dashboard/super-admin/components/realtime/RealtimeSynchronizationHub';

const RealtimeSynchronizationPage: React.FC = () => {
  return (
    <div>
      <Helmet>
        <title>Real-time Synchronization | Super Admin Dashboard</title>
      </Helmet>
      <RealtimeSynchronizationHub />
    </div>
  );
};

export default RealtimeSynchronizationPage;