
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users, Building2, Tag, DollarSign } from 'lucide-react';

interface StatsCardsProps {
  contactsCount: number;
  companiesCount: number;
  leadsCount: number;
  dealsCount: number;
}

const StatsCards: React.FC<StatsCardsProps> = ({ 
  contactsCount, 
  companiesCount, 
  leadsCount, 
  dealsCount 
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium flex items-center">
            <Users className="mr-2 h-5 w-5 text-primary" />
            All Contacts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{contactsCount}</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium flex items-center">
            <Building2 className="mr-2 h-5 w-5 text-primary" />
            Companies
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{companiesCount}</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium flex items-center">
            <Tag className="mr-2 h-5 w-5 text-primary" />
            Leads
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{leadsCount}</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium flex items-center">
            <DollarSign className="mr-2 h-5 w-5 text-primary" />
            Deals
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{dealsCount}</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default StatsCards;
