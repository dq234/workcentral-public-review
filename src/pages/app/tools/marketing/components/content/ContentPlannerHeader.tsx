
import React from 'react';
import { Button } from "@/components/ui/button";
import { PlusCircle, ChevronLeft, ChevronRight } from "lucide-react";

interface ContentPlannerHeaderProps {
  onPreviousWeek: () => void;
  onNextWeek: () => void;
  onAddContent: () => void;
}

export const ContentPlannerHeader: React.FC<ContentPlannerHeaderProps> = ({
  onPreviousWeek,
  onNextWeek,
  onAddContent
}) => {
  return (
    <div className="flex justify-between items-center">
      <h3 className="text-lg font-medium">Content Calendar</h3>
      <div className="flex items-center space-x-2">
        <Button variant="outline" size="sm" onClick={onPreviousWeek}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={onNextWeek}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button size="sm" onClick={onAddContent}>
          <PlusCircle className="h-4 w-4 mr-2" /> Add Content
        </Button>
      </div>
    </div>
  );
};
