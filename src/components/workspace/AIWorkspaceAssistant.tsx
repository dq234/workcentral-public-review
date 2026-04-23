import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bot } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

export const AIWorkspaceAssistant: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          AI Assistant
        </CardTitle>
      </CardHeader>
      <CardContent>
        <GovernedDisclosure icon={Bot} moduleName="AI Workspace Assistant" variant="earlyAccess" />
      </CardContent>
    </Card>
  );
};
