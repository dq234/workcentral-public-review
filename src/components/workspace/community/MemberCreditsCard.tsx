
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CreditCard, TrendingUp, TrendingDown, Plus } from 'lucide-react';
import { MemberCredit } from '@/services/workspace/community/memberService';

interface MemberCreditsCardProps {
  credits: MemberCredit[];
}

const MemberCreditsCard = ({ credits }: MemberCreditsCardProps) => {
  const totalCredits = credits.reduce((sum, credit) => {
    return credit.transaction_type === 'earned' || credit.transaction_type === 'bonus' 
      ? sum + credit.amount 
      : sum - credit.amount;
  }, 0);

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'earned':
      case 'bonus':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'spent':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <CreditCard className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'earned':
        return 'text-green-600';
      case 'spent':
        return 'text-red-600';
      case 'bonus':
        return 'text-blue-600';
      case 'refund':
        return 'text-green-600';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Credits & Transactions
          </CardTitle>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary">{totalCredits}</p>
            <p className="text-sm text-muted-foreground">Available Credits</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Recent Transactions</h4>
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Buy Credits
            </Button>
          </div>

          {credits.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No Transactions Yet</h3>
              <p className="text-muted-foreground">
                Your credit transactions will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {credits.map((credit) => (
                <div key={credit.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getTransactionIcon(credit.transaction_type)}
                    <div>
                      <p className="font-medium">{credit.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(credit.created_at).toLocaleDateString()} at{' '}
                        {new Date(credit.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium ${getTransactionColor(credit.transaction_type)}`}>
                      {credit.transaction_type === 'earned' || credit.transaction_type === 'bonus' ? '+' : '-'}
                      {credit.amount} credits
                    </p>
                    <Badge variant="outline" className="text-xs capitalize">
                      {credit.transaction_type}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default MemberCreditsCard;
