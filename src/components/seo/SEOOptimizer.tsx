import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SITE_URL } from '@/config/urls';

interface SEOOptimizerProps {
  title?: string;
  description?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: string;
  structuredData?: object;
  location?: {
    city: string;
    state: string;
    country: string;
  };
}

export const SEOOptimizer: React.FC<SEOOptimizerProps> = ({
  title = "WorkCentral - Complete Business Setup & Workspace Solutions in Nigeria",
  description = "Transform your business vision into reality with WorkCentral's integrated business solutions including instant company setup, virtual offices, meeting rooms, digital tools, and growth advisory services in Nigeria.",
  keywords = [
    "business setup nigeria",
    "company registration lagos",
    "virtual office nigeria", 
    "meeting rooms abuja",
    "workspace solutions nigeria",
    "CAC registration",
    "business formation nigeria",
    "office space rental",
    "coworking space nigeria"
  ],
  canonicalUrl = SITE_URL,
  ogImage = "/lovable-uploads/bd841dfe-0fc7-423d-97f2-fc2161135bfc.png",
  ogType = "website",
  structuredData,
  location = { city: "Lagos", state: "Lagos State", country: "Nigeria" }
}) => {
  const defaultStructuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "WorkCentral",
    "url": canonicalUrl,
    "logo": `${canonicalUrl}/lovable-uploads/workcentral-logo.png`,
    "description": description,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": location.city,
      "addressRegion": location.state,
      "addressCountry": location.country
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "6.5244",
      "longitude": "3.3792"
    },
    "serviceArea": {
      "@type": "Country",
      "name": "Nigeria"
    },
    "services": [
      "Business Registration",
      "Virtual Office Services",
      "Meeting Room Rental",
      "Coworking Spaces",
      "Digital Business Tools",
      "Workspace Solutions",
      "Company Formation",
      "CAC Registration"
    ],
    "areaServed": [
      "Lagos",
      "Abuja",
      "Port Harcourt",
      "Kano",
      "Ibadan",
      "Nigeria"
    ],
    "priceRange": "₦₊₊",
    "telephone": "+234 2018880236",
    "email": "info@workcentral.ng",
    "sameAs": [
      "https://www.facebook.com/workcentral",
      "https://www.twitter.com/workcentral",
      "https://www.linkedin.com/company/workcentral",
      "https://www.instagram.com/workcentral"
    ]
  };

  const finalStructuredData = structuredData || defaultStructuredData;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{title}</title>
      <meta name="title" content={title} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords.join(", ")} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <meta name="language" content="English" />
      <meta name="author" content="WorkCentral" />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content="WorkCentral - Business Solutions Nigeria" />
      <meta property="og:site_name" content="WorkCentral" />
      <meta property="og:locale" content="en_NG" />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={canonicalUrl} />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={ogImage} />

      {/* Additional SEO Meta Tags */}
      <meta name="geo.region" content="NG" />
      <meta name="geo.placename" content={location.city} />
      <meta name="geo.position" content="6.5244;3.3792" />
      <meta name="ICBM" content="6.5244, 3.3792" />
      
      {/* Business specific */}
      <meta name="business:contact_data:locality" content={location.city} />
      <meta name="business:contact_data:region" content={location.state} />
      <meta name="business:contact_data:country_name" content={location.country} />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(finalStructuredData)}
      </script>
    </Helmet>
  );
};
