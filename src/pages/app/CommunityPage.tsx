/**
 * Community Page - Canonical Community OS Entry Point
 * Route: /app/community
 */

import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useCommunities, useJoinCommunity } from '@/hooks/community/useCommunity.tsx';
import EnhancedCommunityFeed from '@/components/community/EnhancedCommunityFeed';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, LogIn, Building2, Plus, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CreateCommunityDialog from '@/components/community/CreateCommunityDialog';

const CommunityPage = () => {
  const { user, loading: authLoading } = useAuth();
  const { activeWorkspace, isLoading: workspaceLoading } = useWorkspace();
  const { data: communities, isLoading: communitiesLoading } = useCommunities();
  const joinCommunity = useJoinCommunity();
  const navigate = useNavigate();

  // Loading state
  if (authLoading || workspaceLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="max-w-lg mx-auto rounded-2xl border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Community Hub</CardTitle>
            <CardDescription>
              Connect with fellow members, share insights, and grow together.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground mb-6">
              Please sign in to access the member community.
            </p>
            <Button onClick={() => navigate('/auth')} className="gap-2">
              <LogIn className="h-4 w-4" />
              Sign In to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // No active workspace
  if (!activeWorkspace) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="max-w-lg mx-auto rounded-2xl border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Select a Workspace</CardTitle>
            <CardDescription>
              You need an active workspace to access the community.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground mb-6">
              Create or select a workspace to start connecting with your community.
            </p>
            <Button onClick={() => navigate('/app/workspaces')} className="gap-2">
              <Building2 className="h-4 w-4" />
              Go to Workspaces
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // No communities yet - show create CTA
  if (!communitiesLoading && (!communities || communities.length === 0)) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="max-w-lg mx-auto border-dashed border-2 rounded-2xl bg-card/80 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary/20 to-secondary/10 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Start Your Community</CardTitle>
            <CardDescription>
              No communities exist in this workspace yet. Be the first to create one!
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              Communities help workspace members connect, share knowledge, and collaborate on common interests.
            </p>
            <CreateCommunityDialog
              trigger={
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create First Community
                </Button>
              }
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main community feed with gradient header
  return (
    <div className="space-y-6">
      {/* Gradient Hero Header */}
      <div className="rounded-2xl border border-border/50 bg-gradient-to-r from-primary/10 via-secondary/5 to-background p-6 backdrop-blur-sm shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Community Hub
              </h1>
              <p className="text-muted-foreground">Connect, share, and grow with fellow members</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {communities && communities.length > 0 && (
              <Badge variant="secondary">{communities.length} communities</Badge>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm overflow-hidden">
        <EnhancedCommunityFeed />
      </div>
    </div>
  );
};

export default CommunityPage;
