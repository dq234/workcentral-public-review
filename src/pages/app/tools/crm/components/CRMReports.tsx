import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

const CRMReports: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            CRM Reports
          </CardTitle>
          <CardDescription>
            Generate detailed reports on sales, contacts, and performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={FileText} moduleName="CRM Reports" variant="progressive" />
        </CardContent>
      </Card>
    </div>
  );
};

export default CRMReports;
