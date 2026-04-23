
import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpRight, CheckCircle2, Clock, DollarSign, TrendingUp } from 'lucide-react';
import { Progress } from "@/components/ui/progress";
import { Deal, DealStats } from '../../types';
import { useCurrency } from '@/hooks/useCurrency';

interface DealInsightsProps {
  deals: Deal[];
  dealStats: DealStats;
}

const DealInsights: React.FC<DealInsightsProps> = ({ deals, dealStats }) => {
  const { formatPrice } = useCurrency();
  
  // Memoize calculated values to prevent recalculation on re-renders
  const { 
    avgDealValue, 
    pipelineDeals, 
    wonDeals, 
    lostDeals, 
    winRate 
  } = useMemo(() => {
    // Calculate average deal value
    const totalDeals = dealStats.totalDeals || 0;
    const totalValue = dealStats.totalValue || 0;
    const avgValue = totalDeals > 0 ? totalValue / totalDeals : 0;
    
    // Get the number of deals in each major stage
    const pipeline = Object.entries(dealStats.dealsByStage || {})
      .filter(([stage]) => !['closed_won', 'closed_lost'].includes(stage))
      .reduce((sum, [_, count]) => sum + (count as number), 0);
      
    const won = (dealStats.dealsByStage?.['closed_won'] as number) || 0;
    const lost = (dealStats.dealsByStage?.['closed_lost'] as number) || 0;
    
    // Calculate win rate
    const totalClosedDeals = won + lost;
    const winRateValue = totalClosedDeals > 0 ? ((won / totalClosedDeals) * 100).toFixed(0) : '0';
    
    return {
      avgDealValue: avgValue,
      pipelineDeals: pipeline,
      wonDeals: won,
      lostDeals: lost,
      winRate: winRateValue
    };
  }, [dealStats]);
  
  return (
    <>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Deal Statistics</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold">{formatPrice(dealStats.totalValue || 0)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-primary/70" />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Average Deal</p>
                <p className="text-2xl font-bold">{formatPrice(avgDealValue)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary/70" />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Win Rate</p>
                <p className="text-2xl font-bold">{winRate}%</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-500/70" />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Deals</p>
                <p className="text-2xl font-bold">{pipelineDeals}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500/70" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Deal Pipeline</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="space-y-4">
            {Object.entries(dealStats.dealsByStage || {}).map(([stage, count]) => {
              const totalDeals = dealStats.totalDeals || 1;
              const countAsNumber = count as number || 0;
              const percentage = Math.round((countAsNumber / totalDeals) * 100);
              let color = "bg-primary";
              
              if (stage === 'closed_won') color = "bg-green-500";
              if (stage === 'closed_lost') color = "bg-red-500";
              if (stage === 'negotiation') color = "bg-amber-500";
              if (stage === 'proposal') color = "bg-blue-500";
              
              return (
                <div key={stage} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium capitalize">{stage.replace('_', ' ')}</span>
                    <span className="text-muted-foreground">{countAsNumber} deals ({percentage}%)</span>
                  </div>
                  <Progress value={percentage} className={color} />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default React.memo(DealInsights);
