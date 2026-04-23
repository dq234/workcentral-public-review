/**
 * Community Journey Banner
 * Shows contextual content based on user's stage
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  Users, 
  Rocket, 
  Building,
  ArrowRight,
  CheckCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { CommunityStage } from '@/types/community-journey';

interface CommunityJourneyBannerProps {
  stage: CommunityStage;
  onboardingProgress?: number;
  memberName?: string;
}

const stageContent: Record<CommunityStage, {
  icon: React.ElementType;
  title: string;
  description: string;
  cta: string;
  action: string;
  gradient: string;
}> = {
  first_visit: {
    icon: Sparkles,
    title: 'Welcome to Our Community!',
    description: 'Complete your profile and start connecting with fellow professionals.',
    cta: 'Get Started',
    action: '/app/member-community?tab=profile',
    gradient: 'from-blue-500/10 to-cyan-500/10',
  },
  repeat_usage: {
    icon: Users,
    title: 'You\'re Becoming a Regular!',
    description: 'Join as a member to unlock exclusive benefits and save on your workspace.',
    cta: 'Explore Membership',
    action: '/services/coworking?tab=membership',
    gradient: 'from-purple-500/10 to-pink-500/10',
  },
  member: {
    icon: Rocket,
    title: 'Welcome Back, Member!',
    description: 'Check out what\'s happening in the community this week.',
    cta: 'View Events',
    action: '/app/member-community?tab=events',
    gradient: 'from-green-500/10 to-emerald-500/10',
  },
  expansion: {
    icon: Building,
    title: 'Growing with Us!',
    description: 'Explore additional services to support your business growth.',
    cta: 'Business Services',
    action: '/office-solutions',
    gradient: 'from-amber-500/10 to-orange-500/10',
  },
};

const CommunityJourneyBanner: React.FC<CommunityJourneyBannerProps> = ({
  stage,
  onboardingProgress,
  memberName,
}) => {
  const navigate = useNavigate();
  const content = stageContent[stage];
  const Icon = content.icon;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className={`overflow-hidden bg-gradient-to-r ${content.gradient} border-primary/20`}>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Icon className="h-7 w-7 text-primary" />
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-semibold">
                  {memberName ? content.title.replace('!', `, ${memberName}!`) : content.title}
                </h2>
                {stage === 'member' && (
                  <Badge variant="default" className="bg-green-600">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Active Member
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">{content.description}</p>
              
              {stage === 'first_visit' && onboardingProgress !== undefined && (
                <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="h-2 w-24 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${onboardingProgress}%` }}
                    />
                  </div>
                  <span>{onboardingProgress}% complete</span>
                </div>
              )}
            </div>
            
            <Button 
              onClick={() => navigate(content.action)}
              className="gap-2 flex-shrink-0"
            >
              {content.cta}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default CommunityJourneyBanner;
