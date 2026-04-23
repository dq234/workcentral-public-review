import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import ContactsList from './ContactsList';
import ContactForm from './ContactForm';
import ContactDetails from './ContactDetails';
import ContactImportExport from './ContactImportExport';

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company?: string;
  position?: string;
  status: 'lead' | 'prospect' | 'customer' | 'inactive';
  source?: string;
  tags?: string[];
  notes?: string;
  address?: string;
  website?: string;
  linkedinUrl?: string;
  lastContact?: string;
  createdAt?: string;
  totalValue?: number;
  totalDeals?: number;
}

type ViewMode = 'list' | 'create' | 'edit' | 'details' | 'import';

const ContactsManagement: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  const handleCreateContact = () => {
    setSelectedContact(null);
    setViewMode('create');
  };

  const handleEditContact = (contact: Contact) => {
    setSelectedContact(contact);
    setViewMode('edit');
  };

  const handleViewContact = (contact: Contact) => {
    setSelectedContact(contact);
    setViewMode('details');
  };

  const handleDeleteContact = async (contactId: string) => {
    try {
      const { error } = await supabase.from('crm_contacts').delete().eq('id', contactId);
      if (error) throw error;
      toast.success('Contact deleted successfully');
    } catch (err) {
      console.error('Failed to delete contact:', err);
      toast.error('Failed to delete contact');
    }
  };

  const handleSaveContact = async (contact: Contact) => {
    try {
      const payload: Record<string, unknown> = {
        name: `${contact.firstName} ${contact.lastName}`.trim(),
        first_name: contact.firstName,
        last_name: contact.lastName,
        email: contact.email,
        phone: contact.phone || null,
        company: contact.company || null,
        position: contact.position || null,
        status: contact.status,
        tags: contact.tags || [],
        notes: contact.notes || null,
      };
      if (viewMode === 'edit' && contact.id) {
        const { error } = await supabase.from('crm_contacts').update(payload).eq('id', contact.id);
        if (error) throw error;
        toast.success('Contact updated');
      } else {
        const { error } = await supabase.from('crm_contacts').insert([payload as any]);
        if (error) throw error;
        toast.success('Contact created');
      }
      setViewMode('list');
    } catch (err) {
      console.error('Failed to save contact:', err);
      toast.error('Failed to save contact');
    }
  };

  const handleImportComplete = (result: any) => {
    console.log('Import completed:', result);
    setViewMode('list');
  };

  const handleBackToList = () => {
    setSelectedContact(null);
    setViewMode('list');
  };

  const renderContent = () => {
    switch (viewMode) {
      case 'create':
      case 'edit':
        return (
          <ContactForm
            contact={selectedContact || undefined}
            onSave={handleSaveContact}
            onCancel={handleBackToList}
            isEditing={viewMode === 'edit'}
          />
        );
      case 'details':
        return selectedContact ? (
          <ContactDetails
            contact={selectedContact}
            onEdit={() => handleEditContact(selectedContact)}
            onBack={handleBackToList}
          />
        ) : null;
      case 'import':
        return (
          <ContactImportExport
            onImportComplete={handleImportComplete}
            onClose={handleBackToList}
          />
        );
      default:
        return (
          <ContactsList
            onCreateContact={handleCreateContact}
            onEditContact={handleEditContact}
            onViewContact={handleViewContact}
            onDeleteContact={handleDeleteContact}
          />
        );
    }
  };

  return <div className="space-y-6">{renderContent()}</div>;
};

export default ContactsManagement;