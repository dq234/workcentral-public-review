
import React from 'react';
import { RouteObject } from 'react-router-dom';
import { HelpdeskList } from '@/pages/helpdesk/HelpdeskList';
import { HelpdeskDetails } from '@/pages/helpdesk/HelpdeskDetails';
import { HelpdeskForm } from '@/pages/helpdesk/HelpdeskForm';
import RequireAuth from '@/components/auth/RequireAuth';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const HelpdeskFormPage = () => (
  <div className="container mx-auto py-8">
    <Card>
      <CardHeader>
        <CardTitle>Create Support Ticket</CardTitle>
      </CardHeader>
      <CardContent>
        <HelpdeskForm />
      </CardContent>
    </Card>
  </div>
);

export const helpdeskRoutes: RouteObject[] = [
  {
    path: 'helpdesk',
    element: <RequireAuth><WebsiteLayout><HelpdeskList /></WebsiteLayout></RequireAuth>
  },
  {
    path: 'helpdesk/new',
    element: <RequireAuth><WebsiteLayout><HelpdeskFormPage /></WebsiteLayout></RequireAuth>
  },
  {
    path: 'helpdesk/:id',
    element: <RequireAuth><WebsiteLayout><HelpdeskDetails /></WebsiteLayout></RequireAuth>
  }
];
