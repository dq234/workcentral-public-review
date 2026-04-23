/**
 * Coworking Access Page - Marketing Entry Point
 * Route: /services/coworking
 * 
 * Renders the single CoworkingBookingExperience module in marketing mode.
 * SEO metadata stays here, NOT inside the module.
 * 
 * @see src/modules/coworking/CoworkingBookingExperience.tsx (SSOT module)
 */

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Header } from '@/components/website/Header';
import Footer from '@/components/layout/Footer';
import CoworkingBookingExperience from '@/modules/coworking/CoworkingBookingExperience';

const CoworkingAccessPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Coworking Access — Flexible Desks & Day Passes | WorkCentral</title>
        <meta name="description" content="Get flexible coworking access across premium WorkCentral hubs. Day passes, weekly and monthly memberships with high-speed WiFi, power, and community." />
      </Helmet>

      <Header />
      <CoworkingBookingExperience mode="marketing" />
      <Footer />
    </div>
  );
};

export default CoworkingAccessPage;
