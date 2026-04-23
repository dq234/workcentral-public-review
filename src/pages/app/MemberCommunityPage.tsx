
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import EnhancedCommunityFeed from '@/components/community/EnhancedCommunityFeed';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users } from 'lucide-react';

const MemberCommunityPage = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Member Community
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Please sign in to access the member community dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <EnhancedCommunityFeed />;
};

export default MemberCommunityPage;
