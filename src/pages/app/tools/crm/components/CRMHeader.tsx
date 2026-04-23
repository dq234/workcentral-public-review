
import React from 'react';
import AddContactDialog from './AddContactDialog';
import { UseMutationResult } from '@tanstack/react-query';

interface CRMHeaderProps {
  addContactMutation: UseMutationResult<any, Error, any, unknown>;
}

const CRMHeader: React.FC<CRMHeaderProps> = ({ addContactMutation }) => {
  return (
    <div className="flex justify-between items-center">
      <div>
        <h2 className="text-2xl font-bold">Customer Relationship Management</h2>
        <p className="text-muted-foreground">Manage your customers, leads, and sales pipeline</p>
      </div>
      <AddContactDialog addContactMutation={addContactMutation} />
    </div>
  );
};

export default CRMHeader;
