
import React from 'react';
import CreateContentItemDialog from '../content/CreateContentItemDialog';
import { ContentPlannerHeader } from '../content/ContentPlannerHeader';
import { ContentCalendar } from '../content/ContentCalendar';
import { useContentPlanner } from '../content/useContentPlanner';
import { addDays, startOfWeek } from 'date-fns';
import { ContentItem } from '../../types';

// Demo content calendar data
const demoContentItems: ContentItem[] = [
  {
    id: '1',
    title: 'Blog post: 10 Summer Marketing Tips',
    type: 'blog',
    status: 'complete',
    dueDate: addDays(new Date(), 1).toISOString(),
    assignee: 'Maria Chen',
    tags: ['blog', 'summer', 'tips']
  },
  {
    id: '2',
    title: 'Product Announcement Video',
    type: 'video',
    status: 'inProgress',
    dueDate: addDays(new Date(), 2).toISOString(),
    assignee: 'James Smith',
    tags: ['video', 'product']
  },
  {
    id: '3',
    title: 'Customer Success Story: ABC Corp',
    type: 'blog',
    status: 'notStarted',
    dueDate: addDays(new Date(), 3).toISOString(),
    assignee: 'Lisa Johnson',
    tags: ['blog', 'case-study']
  },
  {
    id: '4',
    title: 'Monthly Newsletter',
    type: 'email',
    status: 'inProgress',
    dueDate: addDays(new Date(), 4).toISOString(),
    assignee: 'John Davis',
    tags: ['email', 'newsletter']
  },
  {
    id: '5',
    title: 'Infographic: Industry Trends',
    type: 'graphic',
    status: 'notStarted',
    dueDate: addDays(new Date(), 5).toISOString(),
    assignee: 'Sarah Kim',
    tags: ['graphic', 'data']
  },
];

const ContentPlannerTab: React.FC = () => {
  const {
    contentItems,
    isCreateDialogOpen,
    setIsCreateDialogOpen,
    days,
    handlePreviousWeek,
    handleNextWeek,
    handleCreateContentItem
  } = useContentPlanner(demoContentItems);

  return (
    <div className="space-y-6">
      <ContentPlannerHeader 
        onPreviousWeek={handlePreviousWeek}
        onNextWeek={handleNextWeek}
        onAddContent={() => setIsCreateDialogOpen(true)}
      />
      
      <ContentCalendar 
        days={days} 
        contentItems={contentItems} 
        onOpenCreateDialog={() => setIsCreateDialogOpen(true)} 
      />
      
      <CreateContentItemDialog 
        isOpen={isCreateDialogOpen} 
        onClose={() => setIsCreateDialogOpen(false)}
        onCreateContent={handleCreateContentItem}
      />
    </div>
  );
};

export default ContentPlannerTab;
