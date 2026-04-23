
import React from 'react';
import { Helmet } from 'react-helmet-async';

interface Review {
  author: string;
  rating: number;
  reviewBody: string;
  datePublished: string;
  reviewTitle?: string;
}

interface ReviewSchemaMarkupProps {
  reviews?: Review[];
  aggregateRating?: {
    ratingValue: number;
    reviewCount: number;
    bestRating?: number;
    worstRating?: number;
  };
}

export const ReviewSchemaMarkup: React.FC<ReviewSchemaMarkupProps> = ({
  reviews = [
    {
      author: "Adebayo Johnson",
      rating: 5,
      reviewBody: "WorkCentral made business registration so easy. Professional service and quick turnaround time.",
      datePublished: "2024-11-15",
      reviewTitle: "Excellent Business Setup Service"
    },
    {
      author: "Funmi Adeyemi",
      rating: 5,
      reviewBody: "Their virtual office service is top-notch. Professional address in Lagos and excellent mail handling.",
      datePublished: "2024-11-10",
      reviewTitle: "Best Virtual Office in Lagos"
    },
    {
      author: "Emeka Okonkwo",
      rating: 4,
      reviewBody: "Great meeting rooms and professional environment. Perfect for client meetings.",
      datePublished: "2024-11-05",
      reviewTitle: "Professional Meeting Spaces"
    }
  ],
  aggregateRating = {
    ratingValue: 4.9,
    reviewCount: 1250,
    bestRating: 5,
    worstRating: 1
  }
}) => {
  const organizationWithReviews = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://workcentral.io/#organization",
    "name": "WorkCentral",
    "url": "https://workcentral.io",
    "logo": "https://workcentral.io/lovable-uploads/bd841dfe-0fc7-423d-97f2-fc2161135bfc.png",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": aggregateRating.ratingValue,
      "reviewCount": aggregateRating.reviewCount,
      "bestRating": aggregateRating.bestRating || 5,
      "worstRating": aggregateRating.worstRating || 1
    },
    "review": reviews.map(review => ({
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": review.author
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": review.rating,
        "bestRating": 5,
        "worstRating": 1
      },
      "reviewBody": review.reviewBody,
      "name": review.reviewTitle,
      "datePublished": review.datePublished
    }))
  };

  const localBusinessWithReviews = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "WorkCentral",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "5 Alhaji Tokan Street, Alaka Estate, Surulere",
      "addressLocality": "Lagos",
      "addressRegion": "Lagos State",
      "postalCode": "101283",
      "addressCountry": "NG"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": aggregateRating.ratingValue,
      "reviewCount": aggregateRating.reviewCount,
      "bestRating": aggregateRating.bestRating || 5,
      "worstRating": aggregateRating.worstRating || 1
    },
    "review": reviews.slice(0, 5).map(review => ({
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": review.author
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": review.rating,
        "bestRating": 5
      },
      "reviewBody": review.reviewBody,
      "datePublished": review.datePublished
    }))
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(organizationWithReviews)}
      </script>
      <script type="application/ld+json">
        {JSON.stringify(localBusinessWithReviews)}
      </script>
    </Helmet>
  );
};
