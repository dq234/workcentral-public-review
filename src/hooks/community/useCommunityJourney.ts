/**
 * Community Journey Hook
 * Tracks user progression and provides personalized prompts
 */

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import type { 
  CommunityStage, 
  OnboardingChecklistItem, 
  MembershipUpgradePrompt,
  UserCommunityJourney,
  MemberBenefit
} from '@/types/community-journey';

// Onboarding checklist items for new pass buyers
const ONBOARDING_CHECKLIST: Omit<OnboardingChecklistItem, 'completed'>[] = [
  {
    id: 'welcome_email',
    label: 'Welcome to the Community',
    description: 'Check your email for your welcome message',
    icon: 'Mail',
    priority: 1,
  },
  {
    id: 'create_profile',
    label: 'Create Your Member Profile',
    description: 'Set up your profile to connect with other members',
    action: '/app/member-community?tab=profile',
    icon: 'UserCircle',
    priority: 2,
  },
  {
    id: 'first_checkin',
    label: 'Check In at a Location',
    description: 'Use your QR code to check in when you arrive',
    action: '/app/member-community?tab=checkin',
    icon: 'QrCode',
    priority: 3,
  },
  {
    id: 'browse_events',
    label: 'Browse Upcoming Events',
    description: 'See what\'s happening in the community',
    action: '/app/member-community?tab=events',
    icon: 'Calendar',
    priority: 4,
  },
  {
    id: 'introduce_yourself',
    label: 'Introduce Yourself',
    description: 'Post an introduction in the community feed',
    action: '/app/community',
    icon: 'MessageCircle',
    priority: 5,
  },
];

// Member benefits by category
export const MEMBER_BENEFITS: MemberBenefit[] = [
  // Access benefits
  {
    id: 'desk_access',
    category: 'access',
    title: 'Desk Access',
    description: 'Hot desk access at your selected locations',
    icon: 'Monitor',
    enabled: true,
  },
  {
    id: 'meeting_rooms',
    category: 'access',
    title: 'Meeting Room Hours',
    description: 'Complimentary meeting room hours each month',
    icon: 'Users',
    enabled: true,
    action: '/book-workspace',
  },
  {
    id: 'extended_hours',
    category: 'access',
    title: 'Extended Hours',
    description: 'Access beyond regular business hours',
    icon: 'Clock',
    enabled: false,
  },
  
  // Community benefits
  {
    id: 'member_profile',
    category: 'community',
    title: 'Member Profile',
    description: 'Public profile in the member directory',
    icon: 'UserCircle',
    enabled: true,
    action: '/app/member-community?tab=profile',
  },
  {
    id: 'member_directory',
    category: 'community',
    title: 'Member Directory',
    description: 'Browse and connect with other members',
    icon: 'Users',
    enabled: true,
    action: '/app/community',
  },
  {
    id: 'events_access',
    category: 'community',
    title: 'Community Events',
    description: 'Access to exclusive member events',
    icon: 'Calendar',
    enabled: true,
    action: '/app/member-community?tab=events',
  },
  {
    id: 'startup_showcase',
    category: 'community',
    title: 'Startup Showcase',
    description: 'Feature your startup in our showcase',
    icon: 'Rocket',
    enabled: true,
  },
  
  // Perks
  {
    id: 'partner_discounts',
    category: 'perks',
    title: 'Partner Discounts',
    description: 'Exclusive discounts from our partners',
    icon: 'Tag',
    enabled: true,
    action: '/app/member-community?tab=perks',
  },
  {
    id: 'talent_marketplace',
    category: 'perks',
    title: 'Talent Marketplace',
    description: 'Post jobs or find opportunities',
    icon: 'Briefcase',
    enabled: true,
  },
  {
    id: 'learning_content',
    category: 'perks',
    title: 'Learning Content',
    description: 'Access curated learning resources',
    icon: 'BookOpen',
    enabled: true,
  },
  
  // Services
  {
    id: 'private_office',
    category: 'services',
    title: 'Private Office Upgrade',
    description: 'Upgrade to a dedicated private office',
    icon: 'Building',
    enabled: true,
    action: '/office-solutions/private-offices',
  },
  {
    id: 'virtual_office',
    category: 'services',
    title: 'Virtual Office',
    description: 'Add a professional business address',
    icon: 'Mail',
    enabled: true,
    action: '/services/virtual-office',
  },
  {
    id: 'founder_programs',
    category: 'services',
    title: 'Founder Programs',
    description: 'Join accelerator and incubator programs',
    icon: 'Zap',
    enabled: true,
  },
];

// Determine user's community stage based on signals
export const determineStage = (signals: {
  hasMembership: boolean;
  totalPasses: number;
  totalCheckIns: number;
  hasPrivateOffice: boolean;
}): CommunityStage => {
  const { hasMembership, totalPasses, totalCheckIns, hasPrivateOffice } = signals;
  
  if (hasPrivateOffice) return 'expansion';
  if (hasMembership) return 'member';
  if (totalPasses >= 2 || totalCheckIns >= 3) return 'repeat_usage';
  return 'first_visit';
};

// Get upgrade prompt based on usage
export const getUpgradePrompt = (
  stage: CommunityStage,
  signals: { totalPasses: number; totalCheckIns: number }
): MembershipUpgradePrompt | null => {
  if (stage !== 'repeat_usage') return null;
  
  if (signals.totalPasses >= 3) {
    return {
      id: 'heavy_pass_user',
      trigger: '3+ passes purchased',
      title: 'You\'re a Regular! Save 25% with Membership',
      description: `You've purchased ${signals.totalPasses} passes this month. A membership would save you money and unlock exclusive benefits.`,
      savings_percent: 25,
      benefits: [
        'Unlimited access at your preferred location',
        'Member directory & networking',
        '2 hours of meeting room time monthly',
        'Exclusive member events',
        'Partner discounts',
      ],
      cta_text: 'View Membership Plans',
      cta_action: '/services/coworking?tab=membership',
    };
  }
  
  if (signals.totalCheckIns >= 4) {
    return {
      id: 'frequent_visitor',
      trigger: '4+ check-ins',
      title: 'Make It Official',
      description: 'You clearly love working here! Join as a member and unlock the full community experience.',
      benefits: [
        'Join the member community',
        'Access startup showcase',
        'Connect with other founders',
        'Save on your monthly workspace costs',
      ],
      cta_text: 'Become a Member',
      cta_action: '/services/coworking?tab=membership',
    };
  }
  
  return null;
};

// Main hook
export const useCommunityJourney = () => {
  const { user } = useAuth();
  
  // Fetch user's pass purchases
  const { data: passOrders = [] } = useQuery({
    queryKey: ['community-journey', 'passes', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const { data, error } = await supabase
        .from('coworking_access_orders')
        .select('id, created_at')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .gte('created_at', thirtyDaysAgo.toISOString());
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });
  
  // Fetch user's check-ins
  const { data: checkIns = [] } = useQuery({
    queryKey: ['community-journey', 'checkins', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const { data, error } = await supabase
        .from('access_sessions')
        .select('id, check_in_time')
        .eq('person_profile_id', user.id)
        .eq('session_type', 'coworking')
        .gte('check_in_time', thirtyDaysAgo.toISOString());
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });
  
  // Fetch user's membership status
  const { data: membership } = useQuery({
    queryKey: ['community-journey', 'membership', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('coworking_memberships')
        .select('id, status')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .limit(1)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });
  
  // Fetch member profile completion
  const { data: memberProfile } = useQuery({
    queryKey: ['community-journey', 'profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, bio, avatar_url')
        .eq('id', user.id)
        .limit(1)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });
  
  // Calculate stage and signals
  const signals = useMemo(() => ({
    hasMembership: !!membership,
    totalPasses: passOrders.length,
    totalCheckIns: checkIns.length,
    hasPrivateOffice: false, // TODO: Check private office leases
  }), [membership, passOrders, checkIns]);
  
  const stage = useMemo(() => determineStage(signals), [signals]);
  
  const upgradePrompt = useMemo(() => 
    getUpgradePrompt(stage, { 
      totalPasses: signals.totalPasses, 
      totalCheckIns: signals.totalCheckIns 
    }), 
    [stage, signals]
  );
  
  // Calculate onboarding progress
  const onboardingChecklist = useMemo((): OnboardingChecklistItem[] => {
    return ONBOARDING_CHECKLIST.map(item => ({
      ...item,
      completed: 
        item.id === 'welcome_email' ? true : // Assume sent
        item.id === 'create_profile' ? !!(memberProfile?.bio || memberProfile?.first_name) :
        item.id === 'first_checkin' ? checkIns.length > 0 :
        item.id === 'browse_events' ? true : // Can't easily track
        item.id === 'introduce_yourself' ? false : // TODO: Check posts
        false,
    }));
  }, [memberProfile, checkIns]);
  
  const onboardingProgress = useMemo(() => {
    const completed = onboardingChecklist.filter(i => i.completed).length;
    return Math.round((completed / onboardingChecklist.length) * 100);
  }, [onboardingChecklist]);
  
  // Get relevant benefits based on stage
  const availableBenefits = useMemo(() => {
    if (stage === 'first_visit' || stage === 'repeat_usage') {
      // Pass buyers see limited benefits
      return MEMBER_BENEFITS.filter(b => 
        b.id === 'desk_access' || b.id === 'events_access'
      );
    }
    // Members see all benefits
    return MEMBER_BENEFITS;
  }, [stage]);
  
  return {
    stage,
    signals,
    upgradePrompt,
    onboardingChecklist,
    onboardingProgress,
    availableBenefits,
    allBenefits: MEMBER_BENEFITS,
    isLoading: false,
  };
};
