
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { SocialMediaVerification } from './SocialMediaVerification';
import { ReviewSchemaMarkup } from './ReviewSchemaMarkup';
import { SITE_URL, ORGANIZATION_INFO } from '@/config/urls';

interface UltimateSEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
  noIndex?: boolean;
  structuredData?: object;
  includeReviews?: boolean;
}

export const UltimateSEO: React.FC<UltimateSEOProps> = ({
  title = "WorkCentral Nigeria - Complete Business Setup & Workspace Solutions | #1 in Lagos, Abuja",
  description = "Nigeria's leading business setup platform. Register your company, get virtual offices, book meeting rooms & access digital tools. Trusted by 10,000+ businesses across Lagos, Abuja & Nigeria.",
  keywords = [
    "business registration nigeria",
    "company setup lagos", 
    "virtual office nigeria",
    "meeting rooms abuja",
    "workspace solutions nigeria",
    "CAC registration online",
    "business formation nigeria",
    "coworking space lagos",
    "office rental nigeria",
    "business address nigeria"
  ],
  canonicalUrl,
  ogImage = `${SITE_URL}/lovable-uploads/bd841dfe-0fc7-423d-97f2-fc2161135bfc.png`,
  noIndex = false,
  structuredData,
  includeReviews = true
}) => {
  const location = useLocation();
  const fullCanonicalUrl = canonicalUrl || `${SITE_URL}${location.pathname}`;

  const defaultStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        "name": ORGANIZATION_INFO.name,
        "alternateName": ["WorkCentral Nigeria", "Work Central"],
        "url": SITE_URL,
        "logo": {
          "@type": "ImageObject",
          "url": ORGANIZATION_INFO.logo,
          "width": 512,
          "height": 512
        },
        "description": description,
        "address": {
          "@type": "PostalAddress",
          "streetAddress": ORGANIZATION_INFO.address.streetAddress,
          "addressLocality": ORGANIZATION_INFO.address.addressLocality,
          "addressRegion": ORGANIZATION_INFO.address.addressRegion,
          "postalCode": ORGANIZATION_INFO.address.postalCode,
          "addressCountry": ORGANIZATION_INFO.address.addressCountry
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 6.5244,
          "longitude": 3.3792
        },
        "telephone": ORGANIZATION_INFO.phone,
        "email": ORGANIZATION_INFO.email,
        "priceRange": "₦₊₊",
        "paymentAccepted": ["Cash", "Credit Card", "Bank Transfer"],
        "currenciesAccepted": "NGN",
        "openingHours": "Mo-Fr 08:00-18:00",
        "serviceArea": {
          "@type": "Country",
          "name": "Nigeria"
        },
        "areaServed": ["Lagos", "Abuja", "Port Harcourt", "Kano", "Ibadan"],
        "services": [
          "Business Registration",
          "Virtual Office Services", 
          "Meeting Room Rental",
          "Coworking Spaces",
          "Digital Business Tools"
        ],
        "foundingDate": "2020",
        "numberOfEmployees": "50-100",
        "slogan": "Transform Your Business Vision into Reality",
        "sameAs": ORGANIZATION_INFO.sameAs
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        "url": SITE_URL,
        "name": "WorkCentral Nigeria",
        "description": description,
        "publisher": {
          "@id": `${SITE_URL}/#organization`
        },
        "potentialAction": [
          {
            "@type": "SearchAction",
            "target": `${SITE_URL}/search?q={search_term_string}`,
            "query-input": "required name=search_term_string"
          }
        ],
        "inLanguage": "en-NG"
      },
      {
        "@type": "WebPage",
        "@id": `${fullCanonicalUrl}#webpage`,
        "url": fullCanonicalUrl,
        "name": title,
        "isPartOf": {
          "@id": `${SITE_URL}/#website`
        },
        "about": {
          "@id": `${SITE_URL}/#organization`
        },
        "description": description,
        "breadcrumb": {
          "@id": `${fullCanonicalUrl}#breadcrumb`
        },
        "inLanguage": "en-NG"
      },
      {
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/#localbusiness`,
        "name": ORGANIZATION_INFO.name,
        "address": {
          "@type": "PostalAddress",
          "streetAddress": ORGANIZATION_INFO.address.streetAddress,
          "addressLocality": ORGANIZATION_INFO.address.addressLocality,
          "addressRegion": ORGANIZATION_INFO.address.addressRegion,
          "addressCountry": ORGANIZATION_INFO.address.addressCountry
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 6.5244,
          "longitude": 3.3792
        },
        "openingHoursSpecification": [
          {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            "opens": "08:00",
            "closes": "18:00"
          }
        ]
      }
    ]
  };

  const finalStructuredData = structuredData || defaultStructuredData;

  return (
    <>
      <Helmet>
        {/* Essential Meta Tags */}
        <html lang="en-NG" />
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="keywords" content={keywords.join(", ")} />
        <meta name="robots" content={noIndex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"} />
        <meta name="googlebot" content="index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1" />
        <meta name="language" content="English" />
        <meta name="author" content="WorkCentral" />
        <meta name="copyright" content="WorkCentral" />
        <meta name="distribution" content="global" />
        <meta name="rating" content="general" />
        <link rel="canonical" href={fullCanonicalUrl} />

        {/* Performance & Technical */}
        <meta httpEquiv="x-dns-prefetch-control" content="on" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="msapplication-tap-highlight" content="no" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={fullCanonicalUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:alt" content="WorkCentral - Business Solutions Nigeria" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="WorkCentral" />
        <meta property="og:locale" content="en_NG" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={fullCanonicalUrl} />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />
        <meta name="twitter:image:alt" content="WorkCentral - Business Solutions Nigeria" />

        {/* Geographic and Business */}
        <meta name="geo.region" content="NG-LA" />
        <meta name="geo.placename" content="Lagos, Nigeria" />
        <meta name="geo.position" content="6.5244;3.3792" />
        <meta name="ICBM" content="6.5244, 3.3792" />
        
        {/* Mobile Optimization */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="WorkCentral" />

        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(finalStructuredData)}
        </script>

        {/* Preconnect to external domains */}
        <link rel="preconnect" href="https://fonts.googleapis.com" crossOrigin="" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        
        {/* DNS Prefetch */}
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
      </Helmet>

      {/* Social Media Verification */}
      <SocialMediaVerification />

      {/* Review Schema Markup */}
      {includeReviews && <ReviewSchemaMarkup />}
    </>
  );
};
