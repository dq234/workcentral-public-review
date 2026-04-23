import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

const InsightsHome: React.FC = () => {
  const location = useLocation();
  return (
    <div className="space-y-4">
      <Helmet>
        <title>Insights | WorkCentral</title>
        <meta name="description" content="Executive and BI insights across all hubs." />
        <link rel="canonical" href={`${window.location.origin}${location.pathname}`} />
      </Helmet>
      <h1 className="text-2xl font-bold">Insights</h1>
      <p className="text-muted-foreground">Workspace-wide analytics and executive dashboards.</p>
    </div>
  );
};

export default InsightsHome;
