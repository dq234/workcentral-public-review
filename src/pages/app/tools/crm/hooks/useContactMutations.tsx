
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useTenantIsolation } from "@/hooks/useTenantIsolation";
import { addContact, updateContact, deleteContact, type ContactData } from "../api/contactsApi";

export const useContactMutations = () => {
  const { user } = useAuth();
  const { activeWorkspaceId } = useTenantIsolation();
  const queryClient = useQueryClient();

  // Add Contact Mutation
  const addContactMutation = useMutation({
    mutationFn: async (contactData: any) => {
      if (!user) throw new Error('User not authenticated');
      return addContact(user.id, activeWorkspaceId, contactData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success("Contact added successfully");
    },
    onError: (error) => {
      console.error('Mutation error:', error);
      toast.error("Failed to add contact");
    }
  });

  // Update Contact Mutation
  const updateContactMutation = useMutation({
    mutationFn: async (contactData: ContactData) => {
      if (!user) throw new Error('User not authenticated');
      // Ensure updated_at is set if not provided
      const contactWithTimestamp = {
        ...contactData,
        updated_at: contactData.updated_at || new Date().toISOString()
      };
      return updateContact(contactWithTimestamp);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success("Contact updated successfully");
    },
    onError: (error) => {
      console.error('Mutation error:', error);
      toast.error("Failed to update contact");
    }
  });

  // Delete Contact Mutation
  const deleteContactMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error('User not authenticated');
      return deleteContact(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success("Contact deleted successfully");
    },
    onError: (error) => {
      console.error('Mutation error:', error);
      toast.error("Failed to delete contact");
    }
  });

  return {
    addContactMutation,
    updateContactMutation,
    deleteContactMutation
  };
};
