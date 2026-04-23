
import React from 'react';
import { RouteObject } from 'react-router-dom';

const BusinessSetupHome = () => (
  <div className="container mx-auto px-4 py-16">
    <h1 className="text-4xl font-bold mb-4">Business Setup</h1>
    <p className="text-muted-foreground">Business setup services are being enhanced for your region.</p>
  </div>
);

export const businessSetupRoutes: RouteObject[] = [
  {
    path: '/business-setup',
    element: <BusinessSetupHome />,
  },
];
