import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ZohoMigrationTestRunner } from '@/components/testing/ZohoMigrationTestRunner';

const TestMigrationPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Migration Testing | WorkCentral</title>
        <meta name="description" content="Test and validate Zoho Books migration functionality" />
      </Helmet>
      
      <div className="container mx-auto py-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Migration Testing</h1>
            <p className="text-muted-foreground mt-2">
              Validate the production readiness of the Zoho Books Migration Center
            </p>
          </div>
          
          <ZohoMigrationTestRunner />
        </div>
      </div>
    </>
  );
};

export default TestMigrationPage;