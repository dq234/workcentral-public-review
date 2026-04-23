import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Brain, Power, Settings, Shield, AlertTriangle, CheckCircle } from 'lucide-react';
import { useAISettings, useUpdateAISettings } from '../hooks/useAIPlacement';

interface AISettingsManagerProps {
  tenantId: string;
}

const AISettingsManager: React.FC<AISettingsManagerProps> = ({ tenantId }) => {
  const { data: settings, isLoading } = useAISettings(tenantId);
  const updateSettings = useUpdateAISettings(tenantId);

  const handleToggle = (field: 'ai_enabled' | 'matching_enabled' | 'forecasting_enabled', value: boolean) => {
    updateSettings.mutate({ [field]: value });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Loading AI settings...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const aiEnabled = settings?.ai_enabled ?? false;
  const matchingEnabled = settings?.matching_enabled ?? false;
  const forecastingEnabled = settings?.forecasting_enabled ?? false;

  return (
    <div className="space-y-6">
      {/* Kill Switch Alert */}
      {!aiEnabled && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>AI Features Disabled</AlertTitle>
          <AlertDescription>
            All AI-powered matching and forecasting features are currently disabled. 
            Enable the master AI switch below to activate these features.
          </AlertDescription>
        </Alert>
      )}

      {/* Master Control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Power className="h-5 w-5" />
            Master AI Control
          </CardTitle>
          <CardDescription>
            Global kill switch for all AI-powered placement features
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="ai-master" className="text-base font-medium">
                Enable AI Features
              </Label>
              <p className="text-sm text-muted-foreground">
                When disabled, all AI matching and forecasting will be unavailable
              </p>
            </div>
            <Switch
              id="ai-master"
              checked={aiEnabled}
              onCheckedChange={(checked) => handleToggle('ai_enabled', checked)}
              disabled={updateSettings.isPending}
            />
          </div>

          <div className="mt-4 flex items-center gap-2">
            <Badge variant={aiEnabled ? 'default' : 'secondary'}>
              {aiEnabled ? (
                <>
                  <CheckCircle className="mr-1 h-3 w-3" />
                  AI Active
                </>
              ) : (
                <>
                  <Power className="mr-1 h-3 w-3" />
                  AI Disabled
                </>
              )}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Feature Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Feature Controls
          </CardTitle>
          <CardDescription>
            Enable or disable specific AI capabilities
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Matching Control */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Label htmlFor="ai-matching" className="text-base font-medium">
                  AI Matching
                </Label>
                <Badge variant="outline" className="text-xs">
                  <Brain className="mr-1 h-3 w-3" />
                  Deterministic
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Generate explainable candidate-job match scores based on skills, readiness, and requirements
              </p>
            </div>
            <Switch
              id="ai-matching"
              checked={matchingEnabled}
              onCheckedChange={(checked) => handleToggle('matching_enabled', checked)}
              disabled={!aiEnabled || updateSettings.isPending}
            />
          </div>

          <Separator />

          {/* Forecasting Control */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Label htmlFor="ai-forecasting" className="text-base font-medium">
                  AI Forecasting
                </Label>
                <Badge variant="outline" className="text-xs">
                  <Brain className="mr-1 h-3 w-3" />
                  Predictive
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Predict placement funnel outcomes for cohorts, courses, and employer partners
              </p>
            </div>
            <Switch
              id="ai-forecasting"
              checked={forecastingEnabled}
              onCheckedChange={(checked) => handleToggle('forecasting_enabled', checked)}
              disabled={!aiEnabled || updateSettings.isPending}
            />
          </div>
        </CardContent>
      </Card>

      {/* Governance Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            AI Governance
          </CardTitle>
          <CardDescription>
            How AI is used in the placement engine
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Human-in-the-Loop</p>
                <p className="text-muted-foreground">
                  AI provides recommendations only. All hiring decisions are made by humans.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Explainable Scores</p>
                <p className="text-muted-foreground">
                  Every match score includes transparent reasons and signal contributions.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">PII Protection</p>
                <p className="text-muted-foreground">
                  No raw PII is sent to external AI providers. All data is redacted and summarized.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Full Audit Trail</p>
                <p className="text-muted-foreground">
                  Every AI action is logged with inputs, outputs, and redaction summaries.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AISettingsManager;
