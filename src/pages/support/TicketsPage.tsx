import React from 'react';
import { SupportTicketsList } from '@/components/support/SupportTicketsList';

const TicketsPage: React.FC = () => {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Support Tickets</h1>
        <p className="text-muted-foreground">
          Manage and track customer support requests and issues
        </p>
      </div>
      
      <SupportTicketsList />
    </div>
  );
};

export default TicketsPage;