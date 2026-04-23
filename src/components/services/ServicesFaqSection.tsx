import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { virtualOfficePlans } from '@/pages/app/services/virtual-office/data/virtualOfficePlans';

const formatNaira = (n: number) => `₦${new Intl.NumberFormat('en-NG').format(n)}`;

const ServicesFaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const { data: dbPrices } = useQuery({
    queryKey: ['services-min-prices-faq'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workspace_resources')
        .select('service_category, hourly_rate, monthly_rate')
        .in('service_category', ['meeting-room', 'private-office', 'coworking']);
      if (error) throw error;
      const mins: Record<string, { hourly?: number; monthly?: number }> = {};
      for (const row of data || []) {
        const cat = row.service_category;
        if (!mins[cat]) mins[cat] = {};
        if (row.hourly_rate != null)
          mins[cat].hourly = Math.min(mins[cat].hourly ?? Infinity, Number(row.hourly_rate));
        if (row.monthly_rate != null)
          mins[cat].monthly = Math.min(mins[cat].monthly ?? Infinity, Number(row.monthly_rate));
      }
      return mins;
    },
    staleTime: 10 * 60 * 1000,
  });

  const voPrice = formatNaira(Math.min(...virtualOfficePlans.map((p) => p.monthlyPrice)));
  const meetingPrice = dbPrices?.['meeting-room']?.hourly
    ? formatNaira(dbPrices['meeting-room'].hourly)
    : '...';
  const privatePrice = dbPrices?.['private-office']?.monthly
    ? formatNaira(dbPrices['private-office'].monthly)
    : '...';

  const faqs = useMemo(
    () => [
      {
        question: 'What is a virtual office and how does it work?',
        answer: `A virtual office gives your business a premium Lagos address without renting physical space. You get professional mail handling, a dedicated phone line, and on-demand meeting room access — starting from ${voPrice}/month.`,
      },
      {
        question: 'Can I upgrade from a virtual office to a private office later?',
        answer:
          'Absolutely. Many clients start with a virtual office and scale into a private office as their team grows. Your transition is seamless — same location, same account manager, no downtime.',
      },
      {
        question: 'How quickly can I get started?',
        answer:
          'Most services activate the same day. Virtual offices are ready within hours of signing up. Private offices and meeting rooms can be booked immediately through our online platform.',
      },
      {
        question: 'How much do meeting rooms cost?',
        answer: `Meeting and training rooms start from ${meetingPrice}/hour with AV equipment included. Same-day booking is available and catering can be arranged.`,
      },
      {
        question: 'What are private office prices?',
        answer: `Private offices start from ${privatePrice}/month. All suites are fully furnished with 24/7 access, high-speed internet, and utilities included.`,
      },
      {
        question: 'Do you offer flexible contracts?',
        answer:
          'Yes — all our services are available on month-to-month terms. No long-term commitment required. You can scale up, downgrade, or cancel at any time.',
      },
    ],
    [voPrice, meetingPrice, privatePrice]
  );

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };

  return (
    <section className="py-20 bg-muted/30">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-block bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            Common Questions
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Everything you need to know about our services. Can't find an answer?{' '}
            <a
              href="https://wa.me/2349162157000"
              className="text-primary underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat with us
            </a>
            .
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto space-y-3">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <motion.div
                key={i}
                className="bg-card border border-border/50 rounded-2xl overflow-hidden"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left font-semibold hover:text-primary transition-colors"
                >
                  <span className="pr-4">{faq.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="px-5 pb-5 text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesFaqSection;
