
import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DollarSign } from "lucide-react";
import { Deal } from "../../types";
import DealRow from './DealRow';
import DealEmptyState from './DealEmptyState';

interface DealsListProps {
  deals: Deal[];
  isLoading: boolean;
  showContactColumn?: boolean;
  onEditDeal: (deal: Deal) => void;
  onDeleteDeal: (dealId: string) => void;
  onAddDeal: () => void;
}

const DealsList: React.FC<DealsListProps> = ({
  deals,
  isLoading,
  showContactColumn = true,
  onEditDeal,
  onDeleteDeal,
  onAddDeal
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center p-4">
        <DollarSign className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (deals.length === 0) {
    return <DealEmptyState onAddDeal={onAddDeal} />;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Deal Name</TableHead>
          {showContactColumn && <TableHead>Contact</TableHead>}
          <TableHead>Value</TableHead>
          <TableHead>Stage</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Close Date</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {deals.map((deal) => (
          <DealRow 
            key={deal.id}
            deal={deal}
            showContact={showContactColumn}
            onEdit={onEditDeal}
            onDelete={onDeleteDeal}
          />
        ))}
      </TableBody>
    </Table>
  );
};

export default DealsList;
