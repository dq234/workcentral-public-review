/**
 * Member Benefits Grid Component
 * Displays available benefits based on membership status
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Monitor,
  Users,
  Clock,
  UserCircle,
  Calendar,
  Rocket,
  Tag,
  Briefcase,
  BookOpen,
  Building,
  Mail,
  Zap,
  Lock,
  ChevronRight,
  Crown
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { MemberBenefit } from '@/types/community-journey';

const iconMap: Record<string, React.ElementType> = {
  Monitor,
  Users,
  Clock,
  UserCircle,
  Calendar,
  Rocket,
  Tag,
  Briefcase,
  BookOpen,
  Building,
  Mail,
  Zap,
};

interface MemberBenefitsGridProps {
  benefits: MemberBenefit[];
  showLocked?: boolean;
  lockedBenefits?: MemberBenefit[];
  onBenefitClick?: (benefit: MemberBenefit) => void;
}

const MemberBenefitsGrid: React.FC<MemberBenefitsGridProps> = ({
  benefits,
  showLocked = true,
  lockedBenefits = [],
  onBenefitClick,
}) => {
  const navigate = useNavigate();
  
  const handleClick = (benefit: MemberBenefit) => {
    if (benefit.action) {
      navigate(benefit.action);
    }
    onBenefitClick?.(benefit);
  };
  
  const groupedBenefits = benefits.reduce((acc, benefit) => {
    if (!acc[benefit.category]) {
      acc[benefit.category] = [];
    }
    acc[benefit.category].push(benefit);
    return acc;
  }, {} as Record<string, MemberBenefit[]>);
  
  const categoryLabels: Record<string, { label: string; icon: React.ElementType }> = {
    access: { label: 'Workspace Access', icon: Monitor },
    community: { label: 'Community', icon: Users },
    perks: { label: 'Member Perks', icon: Tag },
    services: { label: 'Business Services', icon: Building },
  };
  
  return (
    <div className="space-y-6">
      {Object.entries(groupedBenefits).map(([category, categoryBenefits]) => {
        const { label, icon: CategoryIcon } = categoryLabels[category] || { 
          label: category, 
          icon: Zap 
        };
        
        return (
          <div key={category}>
            <div className="flex items-center gap-2 mb-3">
              <CategoryIcon className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">{label}</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {categoryBenefits.map((benefit, index) => {
                const Icon = iconMap[benefit.icon] || Zap;
                
                return (
                  <motion.div
                    key={benefit.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card 
                      className={`h-full transition-all hover:shadow-md ${
                        benefit.action ? 'cursor-pointer hover:border-primary/50' : ''
                      }`}
                      onClick={() => benefit.action && handleClick(benefit)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                            benefit.enabled 
                              ? 'bg-primary/10' 
                              : 'bg-muted'
                          }`}>
                            <Icon className={`h-5 w-5 ${
                              benefit.enabled 
                                ? 'text-primary' 
                                : 'text-muted-foreground'
                            }`} />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-sm">{benefit.title}</p>
                              {!benefit.enabled && (
                                <Lock className="h-3 w-3 text-muted-foreground" />
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {benefit.description}
                            </p>
                          </div>
                          
                          {benefit.action && (
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}
      
      {/* Locked Benefits Section */}
      {showLocked && lockedBenefits.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center gap-2 mb-3">
            <Crown className="h-5 w-5 text-amber-500" />
            <h3 className="font-semibold">Unlock with Membership</h3>
          </div>
          
          <Card className="bg-gradient-to-br from-amber-50/50 to-orange-50/50 dark:from-amber-950/20 dark:to-orange-950/20 border-amber-200/50">
            <CardContent className="p-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {lockedBenefits.slice(0, 6).map((benefit) => {
                  const Icon = iconMap[benefit.icon] || Zap;
                  
                  return (
                    <div 
                      key={benefit.id}
                      className="flex items-center gap-2 text-muted-foreground"
                    >
                      <Icon className="h-4 w-4" />
                      <span className="text-sm">{benefit.title}</span>
                    </div>
                  );
                })}
              </div>
              
              <Button 
                className="w-full mt-4"
                variant="default"
                onClick={() => navigate('/services/coworking?tab=membership')}
              >
                <Crown className="h-4 w-4 mr-2" />
                View Membership Plans
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default MemberBenefitsGrid;
