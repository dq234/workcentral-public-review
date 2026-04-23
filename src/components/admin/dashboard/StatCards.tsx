
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { useInternalLeads, useInternalTickets, useInternalContracts, useInternalKPIs } from '@/hooks/useInternalData';

type StatCardProps = {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
};

const StatCards: React.FC = () => {
  const { data: leads } = useInternalLeads();
  const { data: tickets } = useInternalTickets();
  const { data: contracts } = useInternalContracts();
  const { data: kpis } = useInternalKPIs();

  // Calculate real-time statistics
  const activeLeads = leads?.filter(lead => lead.status === 'active').length || 0;
  const openTickets = tickets?.filter(ticket => ticket.status === 'open').length || 0;
  const activeContracts = contracts?.filter(contract => contract.status === 'active').length || 0;
  const totalKPIs = kpis?.length || 0;

  const stats: StatCardProps[] = [
    { label: 'Active Leads', value: activeLeads.toString(), change: '+8%', trend: 'up' },
    { label: 'Open Tickets', value: openTickets.toString(), change: '-12%', trend: 'down' },
    { label: 'Active Contracts', value: activeContracts.toString(), change: '+24%', trend: 'up' },
    { label: 'KPI Metrics', value: totalKPIs.toString(), change: '+18%', trend: 'up' },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index} className="bg-card overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary/50"></div>
          <CardHeader className="pb-2">
            <CardDescription>{stat.label}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className={`text-xs font-medium mt-1 flex items-center ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {stat.trend === 'up' ? (
                <TrendingUp className="h-3 w-3 mr-1" />
              ) : (
                <TrendingUp className="h-3 w-3 mr-1 transform rotate-180" />
              )}
              {stat.change} from last month
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default StatCards;
