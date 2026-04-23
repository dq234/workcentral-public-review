
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import ContactForm from './ContactForm';
import { Contact } from '../types';
import { UseMutationResult } from '@tanstack/react-query';

interface AddContactDialogProps {
  addContactMutation: UseMutationResult<any, Error, any, unknown>;
}

const AddContactDialog: React.FC<AddContactDialogProps> = ({ addContactMutation }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (contactData: Omit<Contact, 'id' | 'created_at' | 'user_id'>) => {
    addContactMutation.mutate(contactData, {
      onSuccess: () => {
        setIsOpen(false);
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Contact
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Add New Contact</DialogTitle>
        </DialogHeader>
        <ContactForm
          onSubmit={handleSubmit}
          onCancel={() => setIsOpen(false)}
          isSubmitting={addContactMutation.isPending}
          isEditMode={false}
        />
      </DialogContent>
    </Dialog>
  );
};

export default AddContactDialog;
