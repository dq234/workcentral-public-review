/**
 * Partner Perks Card Component
 * Displays available partner discounts for members
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { 
  Gift, 
  ExternalLink, 
  Tag, 
  Calendar,
  Copy,
  Check
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import type { PartnerPerk } from '@/types/community-journey';

// Sample partner perks data
const SAMPLE_PERKS: PartnerPerk[] = [
  {
    id: '1',
    partner_name: 'AWS',
    offer_title: '$5,000 AWS Credits',
    offer_description: 'Get cloud credits to power your startup',
    discount_percent: undefined,
    promo_code: 'WORKSPACE2025',
    category: 'Technology',
  },
  {
    id: '2',
    partner_name: 'Notion',
    offer_title: '6 Months Free',
    offer_description: 'Premium workspace for your team',
    promo_code: 'COWORK-NOTION',
    category: 'Productivity',
  },
  {
    id: '3',
    partner_name: 'Stripe',
    offer_title: 'Waived Fees',
    offer_description: 'No transaction fees on first $10k',
    category: 'Payments',
  },
  {
    id: '4',
    partner_name: 'HubSpot',
    offer_title: '50% Off',
    offer_description: 'First year of HubSpot CRM',
    discount_percent: 50,
    promo_code: 'STARTUPCRM',
    category: 'Sales',
  },
  {
    id: '5',
    partner_name: 'Canva',
    offer_title: '3 Months Pro',
    offer_description: 'Design tools for your brand',
    promo_code: 'WORKCANVA',
    category: 'Design',
  },
];

interface PartnerPerksCardProps {
  perks?: PartnerPerk[];
  isLocked?: boolean;
}

const PartnerPerksCard: React.FC<PartnerPerksCardProps> = ({
  perks = SAMPLE_PERKS,
  isLocked = false,
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  
  const copyPromoCode = (perk: PartnerPerk) => {
    if (perk.promo_code) {
      navigator.clipboard.writeText(perk.promo_code);
      setCopiedId(perk.id);
      toast.success(`Promo code copied: ${perk.promo_code}`);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };
  
  if (isLocked) {
    return (
      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center">
          <div className="text-center p-6">
            <Gift className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <h3 className="font-semibold mb-1">Member Exclusive</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Join as a member to unlock partner perks
            </p>
            <Button size="sm">Become a Member</Button>
          </div>
        </div>
        
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-primary" />
            Partner Perks
          </CardTitle>
        </CardHeader>
        <CardContent className="opacity-40">
          <div className="grid grid-cols-2 gap-3">
            {perks.slice(0, 4).map(perk => (
              <div key={perk.id} className="h-20 bg-muted rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-primary" />
            Partner Perks
          </CardTitle>
          <Badge variant="outline">{perks.length} offers</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-3 pb-2">
            {perks.map((perk, index) => (
              <motion.div
                key={perk.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex-shrink-0 w-64"
              >
                <Card className="h-full hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <Badge variant="secondary" className="text-xs mb-2">
                          {perk.category}
                        </Badge>
                        <h4 className="font-semibold text-sm">
                          {perk.partner_name}
                        </h4>
                      </div>
                      {perk.discount_percent && (
                        <Badge variant="default" className="bg-green-600">
                          -{perk.discount_percent}%
                        </Badge>
                      )}
                    </div>
                    
                    <p className="font-medium text-primary mb-1">
                      {perk.offer_title}
                    </p>
                    <p className="text-xs text-muted-foreground mb-3 whitespace-normal">
                      {perk.offer_description}
                    </p>
                    
                    {perk.promo_code && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full gap-2"
                        onClick={() => copyPromoCode(perk)}
                      >
                        {copiedId === perk.id ? (
                          <>
                            <Check className="h-3 w-3" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {perk.promo_code}
                          </>
                        )}
                      </Button>
                    )}
                    
                    {perk.valid_until && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                        <Calendar className="h-3 w-3" />
                        <span>Valid until {perk.valid_until}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default PartnerPerksCard;
