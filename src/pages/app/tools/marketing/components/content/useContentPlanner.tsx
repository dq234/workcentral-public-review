
import { useState } from 'react';
import { addDays, startOfWeek } from 'date-fns';
import { ContentItem } from '../../types';

export const useContentPlanner = (initialItems: ContentItem[]) => {
  const [contentItems, setContentItems] = useState<ContentItem[]>(initialItems);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  
  const days = Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));
  
  const handlePreviousWeek = () => {
    setCurrentWeekStart(addDays(currentWeekStart, -7));
  };
  
  const handleNextWeek = () => {
    setCurrentWeekStart(addDays(currentWeekStart, 7));
  };
  
  const handleCreateContentItem = (item: ContentItem) => {
    setContentItems([...contentItems, { ...item, id: (contentItems.length + 1).toString() }]);
    setIsCreateDialogOpen(false);
  };

  return {
    contentItems,
    setContentItems,
    isCreateDialogOpen,
    setIsCreateDialogOpen,
    currentWeekStart,
    days,
    handlePreviousWeek,
    handleNextWeek,
    handleCreateContentItem
  };
};
