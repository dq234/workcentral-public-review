import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { SITE_URL, LEARN_BASE_URL, ORGANIZATION_INFO } from '@/config/urls';

interface LearnCanonicalProps {
  title?: string;
  description?: string;
  keywords?: string[];
  ogImage?: string;
  ogType?: string;
  noIndex?: boolean;
  structuredData?: object | object[];
  children?: React.ReactNode;
}

/**
 * LearnCanonical - SEO wrapper for all /learn/* pages
 * Ensures canonical URLs always use workcentral.io domain
 * Automatically generates Organization + WebSite schema
 */
export const LearnCanonical: React.FC<LearnCanonicalProps> = ({
  title = "Recraft - AI-Powered Learning Platform | WorkCentral",
  description = "Transform your career with Recraft by WorkCentral: AI-powered learning platform featuring personalized training, corporate solutions, and career advancement programs.",
  keywords = ["learning platform", "corporate training", "professional development", "online courses"],
  ogImage = "/lovable-uploads/ea5fa02f-7460-4241-bf03-ece3d90b2424.png",
  ogType = "website",
  noIndex = false,
  structuredData,
  children
}) => {
  const location = useLocation();
  
  // Build canonical URL using our central config
  const canonicalUrl = `${SITE_URL}${location.pathname}`;
  const fullOgImage = ogImage.startsWith('http') ? ogImage : `${SITE_URL}${ogImage}`;
  
  // Organization schema - always present on /learn pages
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: ORGANIZATION_INFO.name,
    legalName: ORGANIZATION_INFO.legalName,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: ORGANIZATION_INFO.logo,
      width: 512,
      height: 512
    },
    address: {
      "@type": "PostalAddress",
      ...ORGANIZATION_INFO.address
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: ORGANIZATION_INFO.phone,
      email: ORGANIZATION_INFO.email,
      contactType: "customer service",
      areaServed: "NG",
      availableLanguage: ["English"]
    },
    sameAs: ORGANIZATION_INFO.sameAs
  };
  
  // WebSite schema with search action
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "WorkCentral",
    url: SITE_URL,
    publisher: {
      "@id": `${SITE_URL}/#organization`
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${LEARN_BASE_URL}/search?q={search_term_string}`
      },
      "query-input": "required name=search_term_string"
    }
  };
  
  // WebPage schema
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: title,
    description: description,
    isPartOf: {
      "@id": `${SITE_URL}/#website`
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`
    },
    inLanguage: "en-NG"
  };
  
  // Combine all structured data
  const allStructuredData = [
    organizationSchema,
    websiteSchema,
    webPageSchema,
    ...(Array.isArray(structuredData) ? structuredData : structuredData ? [structuredData] : [])
  ];

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="keywords" content={keywords.join(', ')} />
        <link rel="canonical" href={canonicalUrl} />
        
        {noIndex && <meta name="robots" content="noindex, follow" />}
        
        {/* Open Graph */}
        <meta property="og:type" content={ogType} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={fullOgImage} />
        <meta property="og:site_name" content="WorkCentral" />
        <meta property="og:locale" content="en_NG" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={canonicalUrl} />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={fullOgImage} />
        <meta name="twitter:site" content="@workcentral_ng" />
        
        {/* Combined structured data */}
        <script type="application/ld+json">
          {JSON.stringify(allStructuredData)}
        </script>
      </Helmet>
      {children}
    </>
  );
};

export default LearnCanonical;
