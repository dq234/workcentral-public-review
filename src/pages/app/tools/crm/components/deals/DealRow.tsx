
import React, { memo } from 'react';
import { TableRow, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { User, Calendar, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { Deal } from "../../types";
import DealActionsMenu from './DealActionsMenu';
import { renderStageBadge, renderStatusBadge } from './DealBadgeUtils';
import { useCurrency } from '@/hooks/useCurrency';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface DealRowProps {
  deal: Deal;
  showContact?: boolean;
  onEdit: (deal: Deal) => void;
  onDelete: (dealId: string) => void;
}

const DealRow: React.FC<DealRowProps> = ({ 
  deal, 
  showContact = true,
  onEdit, 
  onDelete 
}) => {
  const { formatPrice } = useCurrency();
  
  // Format date with safer error handling
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (error) {
      console.error(`Error formatting date: ${dateString}`, error);
      return 'Invalid date';
    }
  };

  // Ensure deal has a valid ID
  if (!deal?.id) {
    return (
      <TableRow className="bg-red-50 dark:bg-red-900/20">
        <TableCell colSpan={7} className="text-center py-4">
          <div className="flex items-center justify-center text-red-500">
            <AlertCircle className="h-4 w-4 mr-2" />
            Invalid deal data
          </div>
        </TableCell>
      </TableRow>
    );
  }

  // Safe accessors with fallbacks
  const dealName = deal.name || 'Unnamed Deal';
  const contactName = deal.contact?.name || 'Unknown Contact';
  const dealValue = typeof deal.value === 'number' ? deal.value : 0;
  const closeDate = deal.expected_close_date;

  return (
    <TableRow key={deal.id}>
      <TableCell className="font-medium">{dealName}</TableCell>
      {showContact && (
        <TableCell>
          <div className="flex items-center">
            <User className="h-4 w-4 mr-1 text-muted-foreground" />
            {contactName}
          </div>
        </TableCell>
      )}
      <TableCell>{formatPrice(dealValue)}</TableCell>
      <TableCell>{renderStageBadge(deal.stage)}</TableCell>
      <TableCell>{renderStatusBadge(deal.status)}</TableCell>
      <TableCell>
        <div className="flex items-center">
          <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
          <TooltipProvider delayDuration={300}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span>{formatDate(closeDate)}</span>
              </TooltipTrigger>
              <TooltipContent>
                {closeDate ? 'Expected close date' : 'No close date set'}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </TableCell>
      <TableCell className="text-right">
        <DealActionsMenu 
          onEdit={() => onEdit(deal)} 
          onDelete={() => onDelete(deal.id)} 
        />
      </TableCell>
    </TableRow>
  );
};

// Use memo to prevent unnecessary re-renders
export default memo(DealRow);
