
import React from 'react';
import { Helmet } from 'react-helmet-async';

interface LocalBusinessLocation {
  name: string;
  address: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode?: string;
    addressCountry: string;
  };
  geo: {
    latitude: number;
    longitude: number;
  };
  telephone?: string;
  email?: string;
  openingHours?: string[];
  priceRange?: string;
}

interface LocalSEOSchemaProps {
  locations: LocalBusinessLocation[];
  businessName: string;
  businessType: string;
  description: string;
  website: string;
  logo?: string;
  services?: string[];
}

export const LocalSEOSchema: React.FC<LocalSEOSchemaProps> = ({
  locations,
  businessName,
  businessType,
  description,
  website,
  logo,
  services = []
}) => {
  
  const generateLocalBusinessSchema = () => {
    if (locations.length === 1) {
      // Single location schema
      const location = locations[0];
      return {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": businessName,
        "description": description,
        "url": website,
        "logo": logo,
        "address": {
          "@type": "PostalAddress",
          ...location.address
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": location.geo.latitude,
          "longitude": location.geo.longitude
        },
        "telephone": location.telephone,
        "email": location.email,
        "openingHours": location.openingHours,
        "priceRange": location.priceRange,
        "serviceArea": {
          "@type": "Country",
          "name": "Nigeria"
        },
        "hasOfferCatalog": {
          "@type": "OfferCatalog",
          "name": "Business Services",
          "itemListElement": services.map((service, index) => ({
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": service
            }
          }))
        }
      };
    } else {
      // Multiple locations schema
      return {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": businessName,
        "description": description,
        "url": website,
        "logo": logo,
        "location": locations.map(location => ({
          "@type": "Place",
          "name": location.name,
          "address": {
            "@type": "PostalAddress",
            ...location.address
          },
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": location.geo.latitude,
            "longitude": location.geo.longitude
          },
          "telephone": location.telephone,
          "email": location.email
        }))
      };
    }
  };

  const generateGoogleMyBusinessOptimization = () => {
    return locations.map(location => ({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": `${businessName} - ${location.name}`,
      "description": `${description} Located in ${location.address.addressLocality}, ${location.address.addressRegion}.`,
      "address": {
        "@type": "PostalAddress",
        ...location.address
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": location.geo.latitude,
        "longitude": location.geo.longitude
      },
      "telephone": location.telephone,
      "email": location.email,
      "openingHours": location.openingHours || [
        "Mo-Fr 09:00-18:00",
        "Sa 10:00-16:00"
      ],
      "paymentAccepted": ["Cash", "Credit Card", "Bank Transfer"],
      "currenciesAccepted": "NGN",
      "areaServed": {
        "@type": "State",
        "name": location.address.addressRegion
      }
    }));
  };

  const schema = generateLocalBusinessSchema();
  const localSchemas = generateGoogleMyBusinessOptimization();

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(schema)}
      </script>
      {localSchemas.map((localSchema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(localSchema)}
        </script>
      ))}
    </Helmet>
  );
};

export default LocalSEOSchema;
