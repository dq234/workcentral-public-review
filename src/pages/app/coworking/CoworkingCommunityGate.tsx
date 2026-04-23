/**
 * Coworking Community Gate Page
 * Route: /app/coworking/community
 * Community onboarding and join prompts
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle,
  ChevronRight,
  Circle,
  Gift,
  Loader2,
  Share2,
  Sparkles,
  Star,
  User,
  Users,
  X
} from 'lucide-react';
import { useCoworkingAccess } from '@/hooks/coworking/useCoworkingAccess';
import { useCommunityOnboarding } from '@/hooks/community/useCommunityOnboarding';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const OnboardingStep = ({
  completed,
  title,
  description,
  action,
  onAction,
  isLoading
}: {
  completed: boolean;
  title: string;
  description: string;
  action: string;
  onAction: () => void;
  isLoading?: boolean;
}) => (
  <div className={`flex items-start gap-4 p-4 rounded-xl transition-all ${
    completed ? 'bg-secondary/10' : 'bg-muted/50'
  }`}>
    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
      completed ? 'bg-secondary text-secondary-foreground' : 'bg-background border-2'
    }`}>
      {completed ? (
        <Check className="h-4 w-4" />
      ) : (
        <Circle className="h-4 w-4 text-muted-foreground" />
      )}
    </div>
    <div className="flex-1 min-w-0">
      <h3 className={`font-medium ${completed ? 'text-muted-foreground line-through' : ''}`}>
        {title}
      </h3>
      <p className="text-sm text-muted-foreground mt-1">{description}</p>
      {!completed && (
        <Button 
          variant="outline" 
          size="sm" 
          className="mt-3"
          onClick={onAction}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : null}
          {action}
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      )}
    </div>
  </div>
);

const BenefitCard = ({
  icon: Icon,
  title,
  description
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) => (
  <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
      <Icon className="h-5 w-5 text-primary" />
    </div>
    <div>
      <h4 className="font-medium text-sm">{title}</h4>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  </div>
);

const CoworkingCommunityGate: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  // Enhancement 1: Use recentPassCount from hook instead of computing from activeOrders
  const { hasActiveAccess, activeMembership, recentPassCount, isLoading: isLoadingAccess } = useCoworkingAccess();
  const { 
    onboarding, 
    completionPercentage,
    isComplete,
    isDismissed,
    markProfileCompleted,
    joinCommunity,
    markFirstCheckin,
    dismissOnboarding,
    isUpdating,
    isLoading: isLoadingOnboarding
  } = useCommunityOnboarding();

  // Enhancement 1: Check eligibility using recentPassCount from query
  // This includes expired passes purchased within 30 days
  const isMember = !!activeMembership;
  const isEligible = isMember || recentPassCount >= 2;

  const handleCompleteProfile = () => {
    navigate('/app/profile');
    // We'll mark it complete when they actually save profile
  };

  // Enhancement 2: joinCommunity now calls edge function server-side
  const handleJoinCommunity = async () => {
    await joinCommunity();
    toast.success('Welcome to the community!');
    navigate('/app/community');
  };

  const handleFirstCheckin = () => {
    navigate('/app/coworking/check-in');
  };

  const handleDismiss = async () => {
    await dismissOnboarding();
    toast.info('You can always join the community later from settings');
  };

  // Enhancement 6: Wrap clipboard in try/catch
  const handleInviteFriend = async () => {
    const referralLink = `https://workcentral.ng/r/${user?.id?.slice(0, 8)}`;
    try {
      await navigator.clipboard.writeText(referralLink);
      toast.success('Referral link copied to clipboard!');
    } catch (error) {
      console.error('Clipboard copy failed:', error);
      toast.error('Failed to copy link. Please copy manually: ' + referralLink);
    }
  };

  if (isLoadingAccess || isLoadingOnboarding) {
    return (
      <div className="min-h-screen bg-background p-4">
        <Skeleton className="h-10 w-32 mb-6" />
        <Skeleton className="h-48 w-full rounded-xl mb-4" />
        <Skeleton className="h-32 w-full rounded-xl mb-4" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Community | WorkCentral</title>
        <meta name="description" content="Join the Workcentral community" />
      </Helmet>

      <div className="min-h-screen bg-background pb-20">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/app/coworking">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <h1 className="text-lg font-bold">Community</h1>
            </div>
            {!isComplete && !isDismissed && (
              <Button variant="ghost" size="sm" onClick={handleDismiss}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Eligibility Check */}
          {!hasActiveAccess && (
            <Card className="border-0 shadow-lg">
              <CardContent className="py-12 text-center">
                <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-bold mb-2">Join Our Community</h2>
                <p className="text-muted-foreground mb-6">
                  Get a coworking pass or membership to unlock community access
                </p>
                <Link to="/services/coworking">
                  <Button>Get Access</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {hasActiveAccess && !isEligible && (
            <Card className="border-0 shadow-lg bg-gradient-to-r from-primary/5 to-secondary/5">
              <CardContent className="py-8 text-center">
                <Sparkles className="h-12 w-12 mx-auto text-primary mb-4" />
                <h2 className="text-lg font-bold mb-2">Almost There!</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Use 2 day passes or upgrade to membership to unlock full community access
                </p>
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Badge variant="outline">{recentPassCount}/2 passes used</Badge>
                </div>
                <Link to="/services/coworking">
                  <Button variant="outline">Upgrade to Membership</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Onboarding Progress */}
          {hasActiveAccess && isEligible && !isComplete && !isDismissed && (
            <>
              <Card className="border-0 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-primary to-primary/80 p-4 text-primary-foreground">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="font-bold">Complete Your Setup</h2>
                    <Badge className="bg-white/20 text-white border-0">
                      {completionPercentage}%
                    </Badge>
                  </div>
                  <Progress value={completionPercentage} className="h-2 bg-white/20" />
                </div>
                <CardContent className="p-4 space-y-3">
                  <OnboardingStep
                    completed={onboarding?.profile_completed || false}
                    title="Complete Your Profile"
                    description="Add your photo, bio, and skills to connect with others"
                    action="Complete Profile"
                    onAction={handleCompleteProfile}
                    isLoading={isUpdating}
                  />
                  <OnboardingStep
                    completed={onboarding?.joined_community || false}
                    title="Join the Community"
                    description="Access the member directory and community features"
                    action="Join Now"
                    onAction={handleJoinCommunity}
                    isLoading={isUpdating}
                  />
                  <OnboardingStep
                    completed={onboarding?.first_checkin_completed || false}
                    title="Check In to a Hub"
                    description="Complete your first check-in at any Workcentral hub"
                    action="Check In"
                    onAction={handleFirstCheckin}
                    isLoading={isUpdating}
                  />
                </CardContent>
              </Card>

              {/* Benefits Preview */}
              <Card className="border-0 shadow-md">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Star className="h-4 w-4 text-primary" />
                    Community Benefits
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <BenefitCard
                    icon={Users}
                    title="Member Network"
                    description="Connect with professionals across industries"
                  />
                  <BenefitCard
                    icon={Calendar}
                    title="Exclusive Events"
                    description="Access workshops, talks, and networking events"
                  />
                  <BenefitCard
                    icon={Gift}
                    title="Partner Perks"
                    description="Discounts from our partner network"
                  />
                </CardContent>
              </Card>
            </>
          )}

          {/* Already Joined */}
          {hasActiveAccess && isEligible && (isComplete || onboarding?.joined_community) && (
            <>
              <Card className="border-0 shadow-lg bg-gradient-to-r from-secondary/10 to-primary/10">
                <CardContent className="py-8 text-center">
                  <CheckCircle className="h-16 w-16 mx-auto text-secondary mb-4" />
                  <h2 className="text-xl font-bold mb-2">You're In!</h2>
                  <p className="text-muted-foreground mb-6">
                    Welcome to the Workcentral community
                  </p>
                  <Link to="/app/community">
                    <Button size="lg">
                      <Users className="h-4 w-4 mr-2" />
                      Explore Community
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-3">
                <Link to="/app/community">
                  <Card className="border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer h-full">
                    <CardContent className="p-4 text-center">
                      <Users className="h-8 w-8 mx-auto text-primary mb-2" />
                      <p className="text-sm font-medium">Members</p>
                    </CardContent>
                  </Card>
                </Link>
                <Link to="/app/calendar">
                  <Card className="border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer h-full">
                    <CardContent className="p-4 text-center">
                      <Calendar className="h-8 w-8 mx-auto text-secondary mb-2" />
                      <p className="text-sm font-medium">Events</p>
                    </CardContent>
                  </Card>
                </Link>
              </div>

              {/* Invite */}
              <Card className="border-0 shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Share2 className="h-6 w-6 text-primary" />
                    <div>
                      <h3 className="font-medium">Invite a Friend</h3>
                      <p className="text-xs text-muted-foreground">
                        Share Workcentral with your network
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full" onClick={handleInviteFriend}>
                    <Share2 className="h-4 w-4 mr-2" />
                    Copy Referral Link
                  </Button>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default CoworkingCommunityGate;
