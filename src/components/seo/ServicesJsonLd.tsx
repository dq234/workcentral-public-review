import React from 'react';
import { SITE_URL, ORGANIZATION_INFO } from '@/config/urls';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { virtualOfficePlans } from '@/pages/app/services/virtual-office/data/virtualOfficePlans';

const ServicesJsonLd: React.FC = () => {
  const { data: dbPrices } = useQuery({
    queryKey: ['services-min-prices-seo'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workspace_resources')
        .select('service_category, hourly_rate, monthly_rate')
        .in('service_category', ['meeting-room', 'private-office']);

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

  const voPrice = Math.min(...virtualOfficePlans.map((p) => p.monthlyPrice));
  const meetingPrice = dbPrices?.['meeting-room']?.hourly ?? 15000;
  const privatePrice = dbPrices?.['private-office']?.monthly ?? 250000;

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: ORGANIZATION_INFO.name,
    url: SITE_URL,
    logo: ORGANIZATION_INFO.logo,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+234-916-215-7000',
      contactType: 'sales',
      areaServed: 'NG',
      availableLanguage: 'English',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Business Services',
      itemListElement: [
        {
          '@type': 'OfferCatalog',
          name: 'Workspace Solutions',
          itemListElement: [
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'Virtual Office',
                description:
                  'Professional business address with mail handling, call answering, and meeting room access.',
                url: `${SITE_URL}/services/virtual-office`,
                provider: { '@type': 'Organization', name: ORGANIZATION_INFO.name },
                areaServed: { '@type': 'Country', name: 'Nigeria' },
              },
              priceSpecification: {
                '@type': 'PriceSpecification',
                price: String(voPrice),
                priceCurrency: 'NGN',
                unitText: 'MONTH',
              },
            },
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'Private Office',
                description:
                  'Dedicated, fully furnished office suites with 24/7 access and utilities included.',
                url: `${SITE_URL}/services/private-offices`,
                provider: { '@type': 'Organization', name: ORGANIZATION_INFO.name },
                areaServed: { '@type': 'Country', name: 'Nigeria' },
              },
              priceSpecification: {
                '@type': 'PriceSpecification',
                price: String(privatePrice),
                priceCurrency: 'NGN',
                unitText: 'MONTH',
              },
            },
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'Meeting & Training Rooms',
                description:
                  'Professional meeting spaces with AV equipment, catering options, and flexible booking.',
                url: `${SITE_URL}/services/meeting-rooms`,
                provider: { '@type': 'Organization', name: ORGANIZATION_INFO.name },
                areaServed: { '@type': 'Country', name: 'Nigeria' },
              },
              priceSpecification: {
                '@type': 'PriceSpecification',
                price: String(meetingPrice),
                priceCurrency: 'NGN',
                unitText: 'HOUR',
              },
            },
          ],
        },
      ],
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
    />
  );
};

export default ServicesJsonLd;
