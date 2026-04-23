
import React from 'react';
import { SalesStats } from '../types';
import { Card, CardContent } from '@/components/ui/card';
import { 
  DollarSign, 
  Briefcase, 
  BarChart3,
  CheckCircle, 
  Clock,
  ArrowUpRight
} from 'lucide-react';
import { useCurrency } from '@/hooks/useCurrency';

interface SalesStatsCardsProps {
  stats: SalesStats;
}

const SalesStatsCards: React.FC<SalesStatsCardsProps> = ({ stats }) => {
  const { formatPrice } = useCurrency();
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold">{formatPrice(stats.totalRevenue)}</p>
            </div>
            <div className="p-3 bg-primary/10 rounded-full">
              <DollarSign className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            Year to date
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Deals Closed</p>
              <p className="text-2xl font-bold">{stats.closedDeals}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Briefcase className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            <span className="text-green-600 font-medium">{Math.round((stats.closedDeals / (stats.openDeals + stats.closedDeals)) * 100) || 0}%</span> close rate
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Avg Deal Value</p>
              <p className="text-2xl font-bold">{formatPrice(stats.avgDealValue)}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <BarChart3 className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            <span className="text-blue-600 font-medium">+12%</span> from last quarter
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Win Rate</p>
              <p className="text-2xl font-bold">{stats.winRate}%</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <CheckCircle className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            Based on closed deals
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Sales Cycle</p>
              <p className="text-2xl font-bold">{stats.salesCycle} days</p>
            </div>
            <div className="p-3 bg-amber-100 rounded-full">
              <Clock className="h-6 w-6 text-amber-600" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            Average time to close
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Forecast</p>
              <p className="text-2xl font-bold">{formatPrice(stats.forecast)}</p>
            </div>
            <div className="p-3 bg-indigo-100 rounded-full">
              <ArrowUpRight className="h-6 w-6 text-indigo-600" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            Next quarter projection
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SalesStatsCards;
