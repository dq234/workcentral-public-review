
import React from 'react';
import { Helmet } from 'react-helmet-async';

interface BusinessLocation {
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  phone?: string;
  email?: string;
  website: string;
}

interface LocalCitationBuilderProps {
  business: BusinessLocation;
  citations?: string[];
}

export const LocalCitationBuilder: React.FC<LocalCitationBuilderProps> = ({
  business,
  citations = [
    "Google My Business",
    "Bing Places",
    "Yellow Pages Nigeria",
    "Nigerian Business Directory",
    "Africa Business Portal",
    "Lagos Business Directory",
    "Nigerian Yellow Pages"
  ]
}) => {
  
  const citationSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": business.name,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": business.address,
      "addressLocality": business.city,
      "addressRegion": business.state,
      "addressCountry": business.country
    },
    "telephone": business.phone,
    "email": business.email,
    "url": business.website,
    "sameAs": [
      "https://www.google.com/business/",
      "https://www.bing.com/places/",
      "https://yellowpages.ng/",
      "https://businesslist.ng/"
    ]
  };

  return (
    <>
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(citationSchema)}
        </script>
        
        {/* Local Business NAP (Name, Address, Phone) optimization */}
        <meta name="business:contact_data:street_address" content={business.address} />
        <meta name="business:contact_data:locality" content={business.city} />
        <meta name="business:contact_data:region" content={business.state} />
        <meta name="business:contact_data:country_name" content={business.country} />
        {business.phone && <meta name="business:contact_data:phone_number" content={business.phone} />}
        {business.email && <meta name="business:contact_data:email" content={business.email} />}
        
        {/* Geo-location meta tags */}
        <meta name="geo.region" content="NG" />
        <meta name="geo.placename" content={`${business.city}, ${business.state}`} />
        
        {/* Local search optimization */}
        <meta name="local-business-type" content="Business Services" />
        <meta name="service-area" content={`${business.city}, ${business.state}, Nigeria`} />
      </Helmet>
      
      <div className="hidden">
        {/* Hidden structured data for citation building */}
        <div itemScope itemType="http://schema.org/LocalBusiness">
          <span itemProp="name">{business.name}</span>
          <div itemProp="address" itemScope itemType="http://schema.org/PostalAddress">
            <span itemProp="streetAddress">{business.address}</span>
            <span itemProp="addressLocality">{business.city}</span>
            <span itemProp="addressRegion">{business.state}</span>
            <span itemProp="addressCountry">{business.country}</span>
          </div>
          {business.phone && <span itemProp="telephone">{business.phone}</span>}
          {business.email && <span itemProp="email">{business.email}</span>}
          <span itemProp="url">{business.website}</span>
        </div>
      </div>
    </>
  );
};

export default LocalCitationBuilder;
