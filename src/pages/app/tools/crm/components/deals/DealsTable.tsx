
import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Deal, Contact } from "../../types";
import { Plus } from "lucide-react";
import DealForm from "./DealForm";
import { useToast } from '@/components/ui/use-toast';
import DealsList from './DealsList';
import { UseMutationResult } from '@tanstack/react-query';

interface DealsTableProps {
  contactId?: string;
  contacts: Contact[];
  deals: Deal[];
  addDealMutation: UseMutationResult<any, any, any, any>;
  updateDealMutation: UseMutationResult<any, any, any, any>;
  deleteDealMutation: UseMutationResult<any, any, any, any>;
  isLoading?: boolean;
}

const DealsTable: React.FC<DealsTableProps> = ({ 
  contactId, 
  contacts, 
  deals,
  isLoading = false,
  addDealMutation,
  updateDealMutation,
  deleteDealMutation
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentDeal, setCurrentDeal] = useState<Deal | undefined>();
  const { toast } = useToast();
  
  const handleAddDeal = () => {
    setCurrentDeal(undefined);
    setIsFormOpen(true);
  };
  
  const handleEditDeal = (deal: Deal) => {
    setCurrentDeal(deal);
    setIsFormOpen(true);
  };
  
  const handleFormSubmit = (data: Partial<Deal>) => {
    if (data.id) {
      // Update existing deal
      updateDealMutation.mutate(data as Deal, {
        onSuccess: () => {
          setIsFormOpen(false);
          toast({
            title: "Deal updated",
            description: "The deal has been updated successfully.",
          });
        },
        onError: (error) => {
          toast({
            title: "Error",
            description: "Failed to update deal. Please try again.",
            variant: "destructive",
          });
          console.error('Error updating deal:', error);
        }
      });
    } else {
      // Add new deal
      addDealMutation.mutate(data as any, {
        onSuccess: () => {
          setIsFormOpen(false);
          toast({
            title: "Deal added",
            description: "The deal has been added successfully.",
          });
        },
        onError: (error) => {
          toast({
            title: "Error",
            description: "Failed to add deal. Please try again.",
            variant: "destructive",
          });
          console.error('Error adding deal:', error);
        }
      });
    }
  };
  
  const handleDeleteDeal = (dealId: string) => {
    deleteDealMutation.mutate(dealId, {
      onSuccess: () => {
        toast({
          title: "Deal deleted",
          description: "The deal has been deleted successfully.",
        });
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: "Failed to delete deal. Please try again.",
          variant: "destructive",
        });
        console.error('Error deleting deal:', error);
      }
    });
  };
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Deals</CardTitle>
        <Button size="sm" onClick={handleAddDeal} className="whitespace-nowrap">
          <Plus className="h-4 w-4 mr-1" /> Add Deal
        </Button>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <DealsList
          deals={deals}
          isLoading={isLoading}
          showContactColumn={!contactId}
          onEditDeal={handleEditDeal}
          onDeleteDeal={handleDeleteDeal}
          onAddDeal={handleAddDeal}
        />
      </CardContent>
      
      {isFormOpen && (
        <DealForm
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleFormSubmit}
          contacts={contacts}
          deal={currentDeal}
          isSubmitting={addDealMutation.isPending || updateDealMutation.isPending}
          defaultContactId={contactId}
        />
      )}
    </Card>
  );
};

export default DealsTable;
