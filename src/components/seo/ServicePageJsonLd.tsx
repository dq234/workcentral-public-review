import React from 'react';
import { Helmet } from 'react-helmet-async';

interface ServiceOffer {
  name: string;
  price: number;
  priceCurrency?: string;
  description?: string;
  unitText?: string;
}

interface ServicePageJsonLdProps {
  name: string;
  description: string;
  url: string;
  offers: ServiceOffer[];
  areaServed?: string;
  image?: string;
}

const ServicePageJsonLd: React.FC<ServicePageJsonLdProps> = ({
  name,
  description,
  url,
  offers,
  areaServed = 'Nigeria',
  image,
}) => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url,
    ...(image && { image }),
    provider: {
      '@type': 'LocalBusiness',
      name: 'WorkCentral',
      url: 'https://workcentral.io',
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'NG',
        addressLocality: 'Lagos',
      },
    },
    areaServed: {
      '@type': 'Country',
      name: areaServed,
    },
    offers: offers.map((offer) => ({
      '@type': 'Offer',
      name: offer.name,
      price: offer.price,
      priceCurrency: offer.priceCurrency || 'NGN',
      ...(offer.description && { description: offer.description }),
      ...(offer.unitText && { unitText: offer.unitText }),
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

export default ServicePageJsonLd;
