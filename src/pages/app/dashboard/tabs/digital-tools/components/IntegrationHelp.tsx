
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

const IntegrationHelp: React.FC = () => {
  return (
    <div className="mt-8">
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-medium text-blue-800">Need integration support?</h3>
              <p className="text-blue-700/80 max-w-md">
                Our team can help you integrate your existing systems with our digital tools.
              </p>
            </div>
            <Button asChild className="bg-blue-600 hover:bg-blue-700 shadow-sm whitespace-nowrap gap-2">
              <Link to="/app/support">
                <ExternalLink className="h-4 w-4" />
                Contact Support
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IntegrationHelp;
