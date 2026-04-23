
import React from 'react';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BarChart3, Download } from 'lucide-react';

const UsageTabContent: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Usage Statistics</CardTitle>
        <CardDescription>Monitor how your team is using the platform</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium mb-4">Activity Overview</h3>
            <div className="border rounded-lg p-6 text-center">
              <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Detailed usage statistics will appear here once your team starts using the platform.
              </p>
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-lg font-medium mb-4">Recent Downloads</h3>
            <div className="text-center py-6">
              <Download className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
              <h3 className="text-lg font-medium mb-2">No Downloads Yet</h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-6">
                Your team's document downloads and exports will appear here.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default UsageTabContent;
