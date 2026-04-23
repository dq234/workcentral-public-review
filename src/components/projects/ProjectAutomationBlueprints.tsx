import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap } from 'lucide-react';

const ProjectAutomationBlueprints = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Automation Blueprints
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <Zap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Automation blueprints are being developed</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProjectAutomationBlueprints;