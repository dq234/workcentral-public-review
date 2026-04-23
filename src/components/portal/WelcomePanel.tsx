import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';
import { User, Crown, Calendar } from 'lucide-react';

export const WelcomePanel: React.FC = () => {
  const { user } = useOptimizedAuth();

  // Mock data - replace with real subscription data
  const currentPlan = "Professional";
  const nextRenewal = "March 15, 2024";
  const planColor = currentPlan === "Professional" ? "default" : currentPlan === "Enterprise" ? "secondary" : "outline";

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-full">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Welcome back!</CardTitle>
              <p className="text-sm text-muted-foreground">
                {user?.email || 'Customer'}
              </p>
            </div>
          </div>
          <Badge variant={planColor} className="flex items-center gap-1">
            <Crown className="h-3 w-3" />
            {currentPlan}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>Next renewal: <strong>{nextRenewal}</strong></span>
        </div>
      </CardContent>
    </Card>
  );
};