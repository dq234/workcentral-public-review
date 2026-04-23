
import React, { useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Contact } from '../types';
import { format } from 'date-fns';
import EditContactDialog from './EditContactDialog';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { UseMutationResult } from '@tanstack/react-query';
import SortButton from './SortButton';
import PaginationControls from '@/components/ui/pagination-controls';
import { useContacts } from '../hooks/useContacts';
import usePaginatedData from '@/hooks/usePaginatedData';

interface ContactsTableWithPaginationProps {
  deleteContactMutation: UseMutationResult<any, Error, any, unknown>;
  updateContactMutation: UseMutationResult<any, Error, any, unknown>;
  sortOption?: any;
  setSortOption?: any;
}

const ContactsTableWithPagination: React.FC<ContactsTableWithPaginationProps> = ({
  deleteContactMutation,
  updateContactMutation,
  sortOption,
  setSortOption
}) => {
  const { filteredContacts } = useContacts();
  
  // This simulates fetching paginated data from an API
  // In a real implementation, you would call your API with pagination parameters
  const fetchContacts = async ({ limit, offset }: { limit: number; offset: number }) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      data: filteredContacts.slice(offset, offset + limit),
      total: filteredContacts.length
    };
  };
  
  // Use our custom hook for paginated data
  const {
    data: paginatedContacts,
    isLoading,
    metadata,
    actions
  } = usePaginatedData<Contact>(fetchContacts, 10);

  // Format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMM d, yyyy');
  };

  // Handle delete contact
  const handleDeleteContact = (contactId: string) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      deleteContactMutation.mutate(contactId);
      // Refresh the current page after deletion
      actions.refresh();
    }
  };

  // Memoize table body to prevent unnecessary re-renders
  const tableBody = useMemo(() => (
    <TableBody>
      {paginatedContacts.map((contact) => (
        <TableRow key={contact.id}>
          <TableCell className="font-medium">{contact.name}</TableCell>
          <TableCell>{contact.company}</TableCell>
          <TableCell>{contact.email}</TableCell>
          <TableCell>{contact.phone}</TableCell>
          <TableCell>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              contact.status === 'lead' 
                ? 'bg-blue-100 text-blue-800' 
                : contact.status === 'prospect'
                ? 'bg-amber-100 text-amber-800'
                : 'bg-green-100 text-green-800'
            }`}>
              {contact.status || 'N/A'}
            </span>
          </TableCell>
          <TableCell>{formatDate(contact.last_contacted)}</TableCell>
          <TableCell className="text-right">
            <div className="flex justify-end space-x-2">
              <EditContactDialog 
                updateContactMutation={updateContactMutation}
                contacts={filteredContacts}
                isOpen={false}
                setIsOpen={() => {}}
                currentContact={contact}
                setCurrentContact={() => {}}
              />
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => handleDeleteContact(contact.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  ), [paginatedContacts, filteredContacts, deleteContactMutation, updateContactMutation, formatDate, handleDeleteContact]);

  if (isLoading && paginatedContacts.length === 0) {
    return (
      <div className="flex justify-center p-8">
        <p>Loading contacts...</p>
      </div>
    );
  }

  if (paginatedContacts.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No contacts found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Contacted</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          {tableBody}
        </Table>
      </div>
      
      <div className="flex justify-between items-center text-sm text-muted-foreground">
        <div>
          Showing {Math.min((metadata.page - 1) * 10 + 1, metadata.total)} to {Math.min(metadata.page * 10, metadata.total)} of {metadata.total} contacts
        </div>
        <PaginationControls
          currentPage={metadata.page}
          totalPages={metadata.totalPages}
          onPageChange={actions.goToPage}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default React.memo(ContactsTableWithPagination);
