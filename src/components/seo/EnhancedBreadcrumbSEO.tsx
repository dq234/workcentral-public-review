
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SITE_URL } from '@/config/urls';

interface BreadcrumbItem {
  name: string;
  href: string;
}

interface EnhancedBreadcrumbSEOProps {
  items: BreadcrumbItem[];
}

export const EnhancedBreadcrumbSEO: React.FC<EnhancedBreadcrumbSEOProps> = ({ items }) => {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": `${SITE_URL}${item.href}`
    }))
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(breadcrumbSchema)}
      </script>
    </Helmet>
  );
};
