
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DollarSign, PlusCircle } from 'lucide-react';

interface DealsListProps {
  limit?: number;
}

const DealsList: React.FC<DealsListProps> = ({ limit = 5 }) => {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">Recent Deals</CardTitle>
        <Button variant="outline" size="icon" className="h-8 w-8">
          <PlusCircle className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        {Array.from({ length: limit }).map((_, i) => (
          <div 
            key={i} 
            className="flex items-center justify-between py-2 border-b last:border-0"
          >
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                <DollarSign className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="font-medium">Deal {i + 1}</div>
                <div className="text-xs text-muted-foreground">${(1000 * (i + 1)).toLocaleString()}</div>
              </div>
            </div>
            <div className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
              {i % 2 === 0 ? "Negotiation" : "Proposal"}
            </div>
          </div>
        ))}
        <Button variant="ghost" className="w-full mt-2 text-xs" size="sm">
          View All Deals
        </Button>
      </CardContent>
    </Card>
  );
};

export default DealsList;
