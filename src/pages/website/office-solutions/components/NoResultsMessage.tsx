
import React from 'react';
import { Search } from "lucide-react";

interface NoResultsMessageProps {
  type: string;
}

const NoResultsMessage: React.FC<NoResultsMessageProps> = ({ type }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Search className="h-12 w-12 mb-4 text-muted-foreground opacity-50" />
      <h3 className="text-lg font-semibold mb-2">No {type} found</h3>
      <p className="text-muted-foreground max-w-md">
        We couldn't find any {type} matching your criteria. Try adjusting your filters or check back later for new options.
      </p>
    </div>
  );
};

export default NoResultsMessage;
