
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Monitor, PlusCircle } from 'lucide-react';

const EmptyState: React.FC = () => {
  return (
    <Card className="shadow-sm border-muted/40 bg-card/60 backdrop-blur-sm">
      <CardContent className="py-10">
        <div className="text-center space-y-5">
          <div className="bg-muted/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
            <Monitor className="h-8 w-8 text-muted-foreground opacity-70" />
          </div>
          <div>
            <h3 className="text-lg font-medium">No Digital Tools Yet</h3>
            <p className="text-muted-foreground mt-1 mb-4 max-w-md mx-auto">
              Enhance your business with our digital tools to streamline operations and increase productivity.
            </p>
            <Button asChild className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:opacity-90 shadow-sm">
              <Link to="/app/digital-tools">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Digital Tools
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmptyState;
