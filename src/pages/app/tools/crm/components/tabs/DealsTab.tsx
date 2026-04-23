
import React from 'react';
import { useDeals } from '../../hooks/useDeals';
import { Deal } from '../../types';
import { Card, CardContent } from "@/components/ui/card";
import DealsTable from '../deals/DealsTable';
import DealInsights from '../deals/DealInsights';
import { useContacts } from '../../hooks/useContacts';
import { LoadingPage } from '@/components/loading/LoadingPage';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from 'lucide-react';

interface DealsTabProps {
  deals?: Deal[];
}

const DealsTab: React.FC<DealsTabProps> = ({ deals: propDeals }) => {
  const {
    deals: hookDeals,
    isLoading,
    error,
    dealStats,
    addDealMutation,
    updateDealMutation,
    deleteDealMutation
  } = useDeals();
  
  const { contacts } = useContacts();
  
  const deals = propDeals || hookDeals || [];
  
  if (isLoading) {
    return <LoadingPage />;
  }
  
  if (error) {
    return (
      <Alert variant="destructive" className="max-w-lg mx-auto mt-6">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error.message || "Failed to load deals data"}
        </AlertDescription>
      </Alert>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <DealsTable 
            contacts={contacts} 
            deals={deals}
            addDealMutation={addDealMutation}
            updateDealMutation={updateDealMutation}
            deleteDealMutation={deleteDealMutation}
          />
        </div>
        <div className="md:col-span-1 space-y-6">
          <DealInsights 
            deals={deals} 
            dealStats={dealStats}
          />
        </div>
      </div>
    </div>
  );
};

export default DealsTab;
