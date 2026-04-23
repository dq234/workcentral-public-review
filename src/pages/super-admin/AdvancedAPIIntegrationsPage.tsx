import React from 'react';
import { Helmet } from "react-helmet-async";
import AdvancedAPIIntegrationsHub from '@/modules/dashboard/super-admin/components/integrations/AdvancedAPIIntegrationsHub';

const AdvancedAPIIntegrationsPage: React.FC = () => {
  return (
    <div>
      <Helmet>
        <title>Advanced API Integrations | Super Admin Dashboard</title>
      </Helmet>
      <AdvancedAPIIntegrationsHub />
    </div>
  );
};

export default AdvancedAPIIntegrationsPage;