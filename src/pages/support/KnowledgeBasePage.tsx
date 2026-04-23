import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const KnowledgeBasePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Knowledge Base</h1>
        <p className="text-muted-foreground mt-2">
          Self-service knowledge articles and documentation
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Knowledge Base</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Knowledge base is being developed...</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default KnowledgeBasePage;