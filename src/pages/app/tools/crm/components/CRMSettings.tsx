import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings } from 'lucide-react';

const CRMSettings: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            CRM Settings
          </CardTitle>
          <CardDescription>
            Configure your CRM preferences, integrations, and team settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Settings className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Configuration Center</h3>
            <p className="text-muted-foreground">
              Customize your CRM experience and manage integrations
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CRMSettings;