import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Star, CheckCircle } from 'lucide-react';

interface FloatingBadge {
  text: string;
  icon?: React.ReactNode;
  position: 'top-right' | 'bottom-left' | 'top-left' | 'bottom-right';
}

interface PremiumHeroWrapperProps {
  children: React.ReactNode;
  floatingBadges?: FloatingBadge[];
  backgroundVariant?: 'light' | 'dark';
  className?: string;
}

const badgePositionClasses: Record<string, string> = {
  'top-right': 'top-20 right-10',
  'bottom-left': 'bottom-20 left-10',
  'top-left': 'top-20 left-10',
  'bottom-right': 'bottom-20 right-10',
};

const PremiumHeroWrapper: React.FC<PremiumHeroWrapperProps> = ({
  children,
  floatingBadges = [
    { text: '4.9/5 Rating', icon: <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)}</div>, position: 'top-right' },
    { text: 'ISO Certified', icon: <CheckCircle className="h-5 w-5 text-green-500" />, position: 'bottom-left' },
  ],
  backgroundVariant = 'light',
  className = '',
}) => {
  const bgClass = backgroundVariant === 'dark'
    ? 'bg-gradient-to-br from-foreground via-foreground/95 to-foreground/85'
    : 'bg-gradient-to-br from-background via-primary/5 to-secondary/5';

  return (
    <section className={`relative min-h-screen flex items-center overflow-hidden ${bgClass} ${className}`}>
      {/* Animated Background Orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '2s' }}
        />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl animate-pulse-soft" />
      </div>

      {/* Floating Trust Badges */}
      {floatingBadges.map((badge, index) => (
        <div
          key={index}
          className={`absolute ${badgePositionClasses[badge.position]} hidden lg:block animate-float`}
          style={{ animationDelay: `${index * 1.5}s` }}
        >
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                {badge.icon}
                <span className="text-sm font-medium">{badge.text}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      ))}

      {/* Content */}
      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        {children}
      </div>
    </section>
  );
};

export default PremiumHeroWrapper;
