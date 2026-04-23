import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Clock, TrendingUp, Calendar } from 'lucide-react';
import { UserCreditBalance } from '@/hooks/useMeetingRoomCredits';
import { Link } from 'react-router-dom';

interface CreditBalanceWidgetProps {
  balance: UserCreditBalance | null;
  isLoading?: boolean;
  compact?: boolean;
}

export const CreditBalanceWidget: React.FC<CreditBalanceWidgetProps> = ({
  balance,
  isLoading,
  compact = false,
}) => {
  if (isLoading) {
    return (
      <Card className={compact ? 'p-4' : ''}>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-pulse text-muted-foreground">Loading credits...</div>
        </CardContent>
      </Card>
    );
  }

  const availableHours = balance?.available_credits_hours || 0;
  const totalHours = balance?.total_credits_hours || 0;
  const usedHours = balance?.used_credits_hours || 0;
  const usagePercent = totalHours > 0 ? (usedHours / totalHours) * 100 : 0;

  if (compact) {
    return (
      <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Available Credits</p>
                <p className="text-2xl font-bold text-foreground">{availableHours} hrs</p>
              </div>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/app/credits">Buy More</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Clock className="h-5 w-5 text-primary" />
          Meeting Room Credits
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-3xl font-bold text-primary">{availableHours}</p>
            <p className="text-xs text-muted-foreground">Available</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-foreground">{usedHours}</p>
            <p className="text-xs text-muted-foreground">Used</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-muted-foreground">{totalHours}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Usage</span>
            <span>{usagePercent.toFixed(0)}%</span>
          </div>
          <Progress value={usagePercent} className="h-2" />
        </div>

        {availableHours < 5 && (
          <div className="p-3 bg-warning/10 rounded-lg border border-warning/20">
            <div className="flex items-center gap-2 text-warning text-sm">
              <TrendingUp className="h-4 w-4" />
              <span>Low credits! Consider purchasing more.</span>
            </div>
          </div>
        )}

        <Button className="w-full" asChild>
          <Link to="/app/credits">
            <Calendar className="h-4 w-4 mr-2" />
            {availableHours > 0 ? 'Manage Credits' : 'Buy Credits'}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};
