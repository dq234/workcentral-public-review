
import React from 'react';
import { RouteObject } from 'react-router-dom';

const ServiceManagementHome = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-4">Service Management</h1>
    <p className="text-muted-foreground">Manage your services and bookings.</p>
  </div>
);

export const serviceManagementRoutes: RouteObject[] = [
  {
    path: 'service-management',
    element: <ServiceManagementHome />,
  },
];
