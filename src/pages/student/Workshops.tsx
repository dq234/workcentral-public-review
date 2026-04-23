
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import WorkshopSchedulerView from '@/components/lms/workshops/WorkshopSchedulerView';

const Workshops: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-muted-foreground">Please sign in to view workshops.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Helmet>
        <title>Workshops | Recraft LMS</title>
        <meta name="description" content="Browse and join live and upcoming workshops. Learn with instructors and track your participation." />
        <link rel="canonical" href={`${window.location.origin}${location.pathname}`} />
      </Helmet>
      <WorkshopSchedulerView 
        userId={user.id} 
        isInstructor={false}
      />
    </div>
  );
};

export default Workshops;
