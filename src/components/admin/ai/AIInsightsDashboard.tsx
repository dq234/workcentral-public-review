
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, Zap } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';
import { useRolePrompt } from '@/hooks/useRolePrompt';
import { Badge } from '@/components/ui/badge';

const AIInsightsDashboard: React.FC = () => {
  const aiPrompt = useRolePrompt({ module: 'ai_widgets', state: 'live' });

  return (
    <div className="space-y-6">
      {/* Role-aware AI trust microcopy */}
      {aiPrompt.body && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Brain className="h-4 w-4" />
          <span>{aiPrompt.body}</span>
          {aiPrompt.badges?.map((b) => (
            <Badge key={b} variant="outline" className="text-xs">{b}</Badge>
          ))}
        </div>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="h-5 w-5 mr-2" />
            AI-Powered Business Intelligence
          </CardTitle>
          <CardDescription>
            Machine learning insights and predictive analytics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={Zap} moduleName="AI Business Advisor" variant="earlyAccess" />
        </CardContent>
      </Card>
    </div>
  );
};

export default AIInsightsDashboard;
