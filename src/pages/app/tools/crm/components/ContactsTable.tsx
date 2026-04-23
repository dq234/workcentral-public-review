
import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2 } from 'lucide-react';
import { Contact, SortOption, FilterOptions } from '../types';
import SortButton from './SortButton';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface ContactsTableProps {
  contacts: Contact[];
  onEdit?: (contact: Contact) => void;
  onDelete?: (contactId: string) => void;
  sortOption?: SortOption;
  onSortChange?: (field: string, order: 'asc' | 'desc') => void;
  filterOptions?: FilterOptions;
  onFilterChange?: (key: keyof FilterOptions, value: any) => void;
  companies?: string[];
  isLoading?: boolean;
  deleteContactMutation?: any;
  updateContactMutation?: any;
  allContacts?: Contact[];
}

const ContactsTable: React.FC<ContactsTableProps> = ({
  contacts,
  onEdit,
  onDelete,
  sortOption,
  onSortChange,
  filterOptions,
  onFilterChange,
  companies,
  isLoading = false
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'lead': return 'bg-blue-100 text-blue-800';
      case 'customer': return 'bg-green-100 text-green-800';
      case 'prospect': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDelete = (contactId: string) => {
    if (confirm('Are you sure you want to delete this contact?')) {
      onDelete?.(contactId);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Contacts</h3>
        {sortOption && onSortChange && (
          <SortButton 
            currentSort={sortOption}
            onSortChange={(sort) => onSortChange(sort.field, sort.order)}
          />
        )}
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Contacted</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contacts.map((contact) => (
              <TableRow key={contact.id}>
                <TableCell className="font-medium">{contact.name}</TableCell>
                <TableCell>{contact.email || '-'}</TableCell>
                <TableCell>{contact.company || '-'}</TableCell>
                <TableCell>
                  <Badge className={getStatusColor(contact.status)}>
                    {contact.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {contact.last_contacted 
                    ? new Date(contact.last_contacted).toLocaleDateString()
                    : '-'
                  }
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end space-x-2">
                    {onEdit && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(contact)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(contact.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {contacts.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No contacts found
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactsTable;
