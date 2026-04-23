import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, Upload } from 'lucide-react';

const ClauseAnalyzer: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">AI Clause Analyzer</h3>
        <Button size="sm"><Upload className="h-4 w-4 mr-2" />Upload Contract</Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Contract Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Upload a contract to get AI-powered risk analysis, clause recommendations, and compliance insights.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClauseAnalyzer;