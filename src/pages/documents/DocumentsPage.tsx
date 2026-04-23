import React from 'react';
import { Helmet } from 'react-helmet-async';
import AdvancedDocumentManagement from '@/components/documents/AdvancedDocumentManagement';

const DocumentsPage: React.FC = () => {
  return (
    <div className="container mx-auto py-8">
      <Helmet>
        <title>Document Management | WorkCentral</title>
        <meta name="description" content="Advanced document management with collaboration, versioning, and approval workflows" />
      </Helmet>
      
      <AdvancedDocumentManagement />
    </div>
  );
};

export default DocumentsPage;