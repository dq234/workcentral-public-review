import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Zap, Plus } from 'lucide-react';

const CRMAutomation: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            CRM Automation
          </CardTitle>
          <CardDescription>
            Automate your customer relationship workflows and processes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Zap className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Automation Hub</h3>
            <p className="text-muted-foreground mb-4">
              Set up automated workflows, email sequences, and task management
            </p>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Automation
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CRMAutomation;