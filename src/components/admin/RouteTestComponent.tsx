import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface RouteTestComponentProps {
  title: string;
  description?: string;
  status?: 'working' | 'error';
}

const RouteTestComponent: React.FC<RouteTestComponentProps> = ({ 
  title, 
  description = "This route is working correctly",
  status = 'working'
}) => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {status === 'working' ? (
              <CheckCircle className="h-5 w-5 text-green-500" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
            )}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{description}</p>
          <div className="mt-4 space-y-2">
            <p className="text-sm">Route Status: <span className="font-medium text-green-600">Active</span></p>
            <p className="text-sm">Component: <span className="font-medium">Loaded Successfully</span></p>
            <p className="text-sm">Timestamp: <span className="font-medium">{new Date().toLocaleString()}</span></p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RouteTestComponent;