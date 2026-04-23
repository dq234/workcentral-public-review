import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import {
  BarChart3,
  Calendar,
  DollarSign,
  MoreHorizontal,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Campaign } from '../../types';

interface CampaignsListProps {
  campaigns: Campaign[];
}

const CampaignsList: React.FC<CampaignsListProps> = ({ campaigns }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'planning':
        return 'bg-blue-100 text-blue-800';
      case 'paused':
        return 'bg-amber-100 text-amber-800';
      case 'completed':
        return 'bg-purple-100 text-purple-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      {campaigns.map(campaign => (
        <Card key={campaign.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-0">
            <div className="p-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start gap-3">
                    <div className="rounded-md bg-primary/10 p-2 mt-1">
                      <BarChart3 className="h-5 w-5 text-primary" />
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{campaign.name}</h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                          {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-6 mt-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {campaign.start_date && campaign.end_date ? 
                            `${new Date(campaign.start_date).toLocaleDateString()} - ${new Date(campaign.end_date).toLocaleDateString()}` : 
                            'Dates not set'}
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          Budget: {formatCurrency(campaign.budget || 0)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <ExternalLink className="h-4 w-4 mr-2" /> View
                  </Button>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>Edit Campaign</DropdownMenuItem>
                      <DropdownMenuItem>Duplicate</DropdownMenuItem>
                      {campaign.status === 'active' ? (
                        <DropdownMenuItem>Pause Campaign</DropdownMenuItem>
                      ) : campaign.status === 'paused' ? (
                        <DropdownMenuItem>Resume Campaign</DropdownMenuItem>
                      ) : null}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              
              {campaign.metrics && (
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-muted p-3 rounded-md">
                    <div className="text-sm text-muted-foreground">Impressions</div>
                    <div className="text-lg font-semibold">{campaign.metrics.impressions?.toLocaleString() || '0'}</div>
                  </div>
                  
                  <div className="bg-muted p-3 rounded-md">
                    <div className="text-sm text-muted-foreground">Clicks</div>
                    <div className="text-lg font-semibold">{campaign.metrics.clicks?.toLocaleString() || '0'}</div>
                  </div>
                  
                  <div className="bg-muted p-3 rounded-md">
                    <div className="text-sm text-muted-foreground">Conversions</div>
                    <div className="text-lg font-semibold">{campaign.metrics.conversions?.toLocaleString() || '0'}</div>
                  </div>
                  
                  <div className="bg-muted p-3 rounded-md">
                    <div className="text-sm text-muted-foreground">ROI</div>
                    <div className="text-lg font-semibold">{campaign.metrics.roi || '0'}x</div>
                  </div>
                </div>
              )}
              
              {(campaign.budget || 0) > 0 && (
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Budget spent: {formatCurrency(campaign.spent || 0)} of {formatCurrency(campaign.budget || 0)}</span>
                    <span>{Math.round(((campaign.spent || 0) / (campaign.budget || 1)) * 100)}%</span>
                  </div>
                  <Progress value={((campaign.spent || 0) / (campaign.budget || 1)) * 100} className="h-2" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CampaignsList;