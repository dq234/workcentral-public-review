/**
 * Book a Workspace Page - Unified Entry Point
 * Route: /book-workspace
 */

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Header } from '@/components/website/Header';
import Footer from '@/components/layout/Footer';
import { UnifiedWorkspaceWizard } from '@/components/booking/workspace-wizard';

const BookWorkspacePage = () => {
  return (
    <>
      <Helmet>
        <title>Book a Workspace | Workcentral</title>
        <meta 
          name="description" 
          content="Book coworking access, meeting rooms, training rooms or private offices at any Workcentral location." 
        />
      </Helmet>
      
      <Header />
      
      <main className="pt-16">
        <UnifiedWorkspaceWizard />
      </main>
      
      <Footer />
    </>
  );
};

export default BookWorkspacePage;
