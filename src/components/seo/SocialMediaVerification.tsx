
import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SocialMediaVerificationProps {
  facebookAppId?: string;
  twitterSite?: string;
  linkedinCompanyId?: string;
  instagramUsername?: string;
}

export const SocialMediaVerification: React.FC<SocialMediaVerificationProps> = ({
  facebookAppId = "workcentral.ng",
  twitterSite = "@workcentral",
  linkedinCompanyId = "workcentral",
  instagramUsername = "workcentral"
}) => {
  return (
    <Helmet>
      {/* Facebook Domain Verification */}
      <meta property="fb:app_id" content={facebookAppId} />
      <meta property="fb:pages" content="workcentral" />
      
      {/* Twitter/X Verification */}
      <meta name="twitter:site" content={twitterSite} />
      <meta name="twitter:creator" content={twitterSite} />
      <meta name="twitter:domain" content="workcentral.ng" />
      
      {/* LinkedIn Verification */}
      <meta property="linkedin:owner" content={linkedinCompanyId} />
      
      {/* Instagram Verification */}
      <meta property="instagram:site" content={instagramUsername} />
      
      {/* Pinterest Verification */}
      <meta name="pinterest-rich-pins" content="true" />
      
      {/* WhatsApp Business Verification */}
      <meta property="whatsapp:phone" content="+2347043303377" />
      
      {/* Google Business Verification */}
      <meta name="google-site-verification" content="your-google-verification-code" />
      
      {/* Bing Webmaster Verification */}
      <meta name="msvalidate.01" content="your-bing-verification-code" />
      
      {/* Additional Social Signals */}
      <meta property="article:author" content="https://www.facebook.com/workcentral" />
      <meta property="article:publisher" content="https://www.facebook.com/workcentral" />
      
      {/* Rich Pins for Pinterest */}
      <meta property="og:rich_attachment" content="true" />
    </Helmet>
  );
};
