import React from 'react';
import { Helmet } from 'react-helmet-async';
import ProductivityCollaborationHQ from '../components/ProductivityCollaborationHQ';

const CollaborationPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Productivity & Collaboration HQ | WorkCentral Internal</title>
        <meta name="description" content="Comprehensive productivity and collaboration management with project tracking, task management, and team coordination" />
        <meta name="keywords" content="productivity, collaboration, project management, task tracking, team coordination, workspace analytics" />
      </Helmet>
      <ProductivityCollaborationHQ />
    </>
  );
};

export default CollaborationPage;