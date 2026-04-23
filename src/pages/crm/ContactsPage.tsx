import React from 'react';
import { ContactsList } from '@/components/crm/ContactsList';

const ContactsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Contacts</h1>
        <p className="text-muted-foreground mt-2">
          Manage your customer contacts and leads
        </p>
      </div>
      
      <ContactsList />
    </div>
  );
};

export default ContactsPage;