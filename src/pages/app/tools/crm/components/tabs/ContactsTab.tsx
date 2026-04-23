
import React from 'react';
import { useContacts } from '../../hooks/useContacts';
import ContactsTable from '../ContactsTable';
import ContactForm from '../ContactForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus } from 'lucide-react';
import { Contact } from '../../types';

const ContactsTab: React.FC = () => {
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [editingContact, setEditingContact] = React.useState<Contact | null>(null);

  const {
    filteredContacts,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    addContactMutation,
    updateContactMutation,
    deleteContactMutation,
    sortOption,
    setSortOption,
    filterOptions,
    updateFilterOption,
    resetFilters,
    uniqueCompanies,
    isFiltersActive
  } = useContacts();

  const handleAddContact = (contactData: any) => {
    addContactMutation.mutate(contactData, {
      onSuccess: () => {
        setShowAddForm(false);
      }
    });
  };

  const handleEditContact = (contact: Contact) => {
    setEditingContact(contact);
  };

  const handleUpdateContact = (contactData: Contact) => {
    updateContactMutation.mutate(contactData, {
      onSuccess: () => {
        setEditingContact(null);
      }
    });
  };

  const handleDeleteContact = (contactId: string) => {
    deleteContactMutation.mutate(contactId);
  };

  const handleSortChange = (field: string, order: 'asc' | 'desc') => {
    setSortOption({ field: field as any, order });
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  if (error) {
    return <div className="text-red-500">Error loading contacts: {error.message}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Input
            placeholder="Search contacts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-sm"
          />
          {isFiltersActive && (
            <Button variant="outline" onClick={resetFilters}>
              Clear Filters
            </Button>
          )}
        </div>
        <Button onClick={() => setShowAddForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Contact
        </Button>
      </div>

      <ContactsTable
        contacts={filteredContacts}
        onEdit={handleEditContact}
        onDelete={handleDeleteContact}
        sortOption={sortOption}
        onSortChange={handleSortChange}
        filterOptions={filterOptions}
        onFilterChange={updateFilterOption}
        companies={uniqueCompanies}
      />

      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Contact</DialogTitle>
          </DialogHeader>
          <ContactForm
            onSubmit={handleAddContact}
            onCancel={() => setShowAddForm(false)}
            isSubmitting={addContactMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingContact} onOpenChange={() => setEditingContact(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Contact</DialogTitle>
          </DialogHeader>
          {editingContact && (
            <ContactForm
              contact={editingContact}
              onSubmit={handleUpdateContact}
              onCancel={() => setEditingContact(null)}
              isSubmitting={updateContactMutation.isPending}
              isEditMode
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ContactsTab;
