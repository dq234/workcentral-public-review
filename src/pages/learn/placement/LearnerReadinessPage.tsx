import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Target } from 'lucide-react';
import LearnerReadinessView from '@/modules/placement/components/LearnerReadinessView';

const LearnerReadinessPage: React.FC = () => {
  // Get current user
  const { data: user, isLoading } = useQuery({
    queryKey: ['current-user'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      return user;
    },
  });

  if (isLoading) {
    return (
      <div className="container py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <div className="animate-pulse text-muted-foreground">Loading...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              Please sign in to view your readiness score.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Your Job Readiness | Placement</title>
        <meta name="description" content="Track your job readiness score and see roles you qualify for" />
      </Helmet>

      <div className="container py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Target className="h-8 w-8" />
            Your Placement Readiness
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your progress and see which opportunities match your profile
          </p>
        </div>

        <LearnerReadinessView userId={user.id} />
      </div>
    </div>
  );
};

export default LearnerReadinessPage;
