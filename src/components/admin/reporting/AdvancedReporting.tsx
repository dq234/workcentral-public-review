
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, FileText } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

const AdvancedReporting: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Advanced Reporting Suite
          </CardTitle>
          <CardDescription>
            Custom reports, dashboards, and data visualization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={FileText} moduleName="Advanced Reporting" variant="progressive" />
        </CardContent>
      </Card>
    </div>
  );
};

export default AdvancedReporting;
