import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building, Monitor, Users, DoorOpen, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { virtualOfficePlans } from '@/pages/app/services/virtual-office/data/virtualOfficePlans';

interface PricingPlan {
  icon: React.ElementType;
  name: string;
  price: string;
  unit: string;
  highlight?: string;
  perks: string[];
  link: string;
}

const formatNaira = (amount: number) =>
  `₦${new Intl.NumberFormat('en-NG').format(amount)}`;

const MiniPricingSection: React.FC = () => {
  const { data: dbPrices, isLoading } = useQuery({
    queryKey: ['services-min-prices'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workspace_resources')
        .select('service_category, hourly_rate, daily_rate, monthly_rate')
        .in('service_category', ['meeting-room', 'private-office', 'coworking']);

      if (error) throw error;

      const mins: Record<string, { hourly?: number; monthly?: number }> = {};
      for (const row of data || []) {
        const cat = row.service_category;
        if (!mins[cat]) mins[cat] = {};
        if (row.hourly_rate != null) {
          mins[cat].hourly = Math.min(mins[cat].hourly ?? Infinity, Number(row.hourly_rate));
        }
        if (row.monthly_rate != null) {
          mins[cat].monthly = Math.min(mins[cat].monthly ?? Infinity, Number(row.monthly_rate));
        }
      }
      return mins;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Virtual Office starting price from SSOT (virtualOfficePlans)
  const voStarting = Math.min(...virtualOfficePlans.map((p) => p.monthlyPrice));

  const meetingHourly = dbPrices?.['meeting-room']?.hourly;
  const privateMonthly = dbPrices?.['private-office']?.monthly;

  const plans: PricingPlan[] = [
    {
      icon: Building,
      name: 'Virtual Office',
      price: formatNaira(voStarting),
      unit: '/mo',
      highlight: 'Most Popular',
      perks: ['Business address', 'Mail handling', 'Meeting room access'],
      link: '/services/virtual-office',
    },
    {
      icon: Users,
      name: 'Meeting Rooms',
      price: meetingHourly ? formatNaira(meetingHourly) : '—',
      unit: '/hr',
      perks: ['AV equipment', 'Catering available', 'Same-day booking'],
      link: '/book',
    },
    {
      icon: DoorOpen,
      name: 'Private Offices',
      price: privateMonthly ? formatNaira(privateMonthly) : '—',
      unit: '/mo',
      highlight: 'Premium',
      perks: ['24/7 access', 'Furnished', 'Utilities included'],
      link: '/services/private-offices',
    },
  ];

  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Transparent Pricing</h2>
          <p className="text-muted-foreground">No setup fees. No hidden charges. Cancel anytime.</p>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {plans.map((plan, i) => (
              <motion.div
                key={i}
                className="relative bg-card border border-border/50 rounded-2xl p-6 text-center hover:border-primary/30 hover:shadow-lg transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                {plan.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                    {plan.highlight}
                  </span>
                )}
                <div className="h-11 w-11 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <plan.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-1">{plan.name}</h3>
                <div className="mb-1">
                  <span className="text-xs text-muted-foreground">From</span>
                </div>
                <div className="mb-4">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">{plan.unit}</span>
                </div>
                <ul className="text-sm text-muted-foreground space-y-1.5 mb-5">
                  {plan.perks.map((p, j) => (
                    <li key={j}>✓ {p}</li>
                  ))}
                </ul>
                <Button variant="outline" size="sm" className="w-full group" asChild>
                  <Link to={plan.link}>
                    Learn More
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default MiniPricingSection;
