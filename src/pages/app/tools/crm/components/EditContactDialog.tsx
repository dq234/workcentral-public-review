
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Contact } from '../types';
import ContactForm from './ContactForm';
import ActivityTimeline from './activities/ActivityTimeline';
import DealsTable from './deals/DealsTable';
import { UseMutationResult } from '@tanstack/react-query';
import { Edit, User, Activity, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDeals } from '../hooks/useDeals';

interface EditContactDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  currentContact: Contact | null;
  setCurrentContact: (contact: Contact | null) => void;
  updateContactMutation: UseMutationResult<any, Error, any, unknown>;
  contacts: Contact[];
}

const EditContactDialog: React.FC<EditContactDialogProps> = ({
  isOpen,
  setIsOpen,
  currentContact,
  setCurrentContact,
  updateContactMutation,
  contacts
}) => {
  const [activeTab, setActiveTab] = useState("details");
  
  const { 
    deals, 
    addDealMutation, 
    updateDealMutation, 
    deleteDealMutation
  } = useDeals();
  
  const handleSubmit = (contactData: Contact) => {
    updateContactMutation.mutate(contactData, {
      onSuccess: () => {
        setIsOpen(false);
      }
    });
  };

  if (!currentContact) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle>{currentContact.name}</DialogTitle>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-3 w-full mb-4 bg-muted/50 p-1 rounded-md">
            <TabsTrigger value="details" className="gap-2 data-[state=active]:bg-background data-[state=active]:text-primary font-medium">
              <User className="h-4 w-4" />
              Contact Details
            </TabsTrigger>
            <TabsTrigger value="activities" className="gap-2 data-[state=active]:bg-background data-[state=active]:text-primary font-medium">
              <Activity className="h-4 w-4" />
              Activities
            </TabsTrigger>
            <TabsTrigger value="deals" className="gap-2 data-[state=active]:bg-background data-[state=active]:text-primary font-medium">
              <BarChart3 className="h-4 w-4" />
              Deals
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="details" className="animate-fade-in mt-0">
            <ContactForm
              contact={currentContact}
              onSubmit={handleSubmit}
              onCancel={() => setIsOpen(false)}
              isSubmitting={updateContactMutation.isPending}
              isEditMode={true}
            />
          </TabsContent>
          
          <TabsContent value="activities" className="animate-fade-in mt-0">
            <ActivityTimeline 
              contactId={currentContact.id}
              contactName={currentContact.name}
            />
          </TabsContent>
          
          <TabsContent value="deals" className="animate-fade-in mt-0">
            <DealsTable 
              contactId={currentContact.id}
              contacts={contacts}
              deals={deals || []}
              addDealMutation={addDealMutation}
              updateDealMutation={updateDealMutation}
              deleteDealMutation={deleteDealMutation}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default EditContactDialog;
