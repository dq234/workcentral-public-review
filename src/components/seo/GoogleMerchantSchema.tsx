
import React from 'react';
import { Helmet } from 'react-helmet-async';

interface ServiceOffer {
  name: string;
  description: string;
  price: string;
  priceCurrency: string;
  url: string;
  image?: string;
  category: string;
  areaServed: string[];
}

interface GoogleMerchantSchemaProps {
  services: ServiceOffer[];
}

export const GoogleMerchantSchema: React.FC<GoogleMerchantSchemaProps> = ({ services }) => {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "WorkCentral",
    "url": "https://workcentral.io",
    "logo": "https://workcentral.io/lovable-uploads/workcentral-logo.png",
    "description": "Complete business setup & workspace solutions in Nigeria",
    "telephone": "+2347043303377",
    "email": "bookings@workcentral.ng",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "#5, Alhaji Tokan Street, Alaka Estate",
      "addressLocality": "Surulere",
      "addressRegion": "Lagos State",
      "postalCode": "101283",
      "addressCountry": "NG"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "6.5044",
      "longitude": "3.3650"
    },
    "openingHours": "Mo-Fr 08:00-18:00, Sa 09:00-15:00",
    "priceRange": "₦₊₊",
    "areaServed": [
      {
        "@type": "Country",
        "name": "Nigeria"
      },
      {
        "@type": "City",
        "name": "Lagos"
      }
    ],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "WorkCentral Services",
      "itemListElement": services.map((service) => ({
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": service.name,
          "description": service.description,
          "category": service.category,
          "image": service.image || "https://workcentral.io/lovable-uploads/workcentral-logo.png",
          "url": `https://workcentral.io${service.url}`,
          "areaServed": service.areaServed.map(area => ({
            "@type": "City",
            "name": area
          }))
        },
        "price": service.price,
        "priceCurrency": service.priceCurrency,
        "availability": "https://schema.org/InStock",
        "validFrom": new Date().toISOString(),
        "url": `https://workcentral.io${service.url}`,
        "seller": {
          "@type": "Organization",
          "@id": "https://workcentral.io"
        }
      }))
    },
    "sameAs": [
      "https://www.facebook.com/workcentral",
      "https://www.twitter.com/workcentral_io",
      "https://www.linkedin.com/company/workcentral-io",
      "https://www.instagram.com/workcentral_io"
    ]
  };

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "WorkCentral",
    "image": "https://workcentral.io/lovable-uploads/workcentral-logo.png",
    "description": "Complete business setup & workspace solutions in Nigeria",
    "url": "https://workcentral.io",
    "telephone": "+2347043303377",
    "email": "bookings@workcentral.ng",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "#5, Alhaji Tokan Street, Alaka Estate",
      "addressLocality": "Surulere",
      "addressRegion": "Lagos State",
      "postalCode": "101283",
      "addressCountry": "NG"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "6.5044",
      "longitude": "3.3650"
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        "opens": "08:00",
        "closes": "18:00"
      },
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": "Saturday",
        "opens": "09:00",
        "closes": "15:00"
      }
    ],
    "priceRange": "₦₊₊",
    "currenciesAccepted": "NGN",
    "paymentAccepted": ["Cash", "Credit Card", "Bank Transfer"]
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(organizationSchema)}
      </script>
      <script type="application/ld+json">
        {JSON.stringify(localBusinessSchema)}
      </script>
    </Helmet>
  );
};
