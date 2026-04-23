
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { checkAppStoreCompliance } from '@/utils/appStore/appStoreUtils';

export const AppStoreComplianceChecker: React.FC = () => {
  const compliance = checkAppStoreCompliance();

  const getStatusIcon = (isCompliant: boolean) => {
    return isCompliant ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          App Store Compliance
          <Badge variant={compliance.isCompliant ? 'default' : 'destructive'}>
            {compliance.score}% Complete
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Compliance Score</span>
            <span className={getScoreColor(compliance.score)}>{compliance.score}%</span>
          </div>
          <Progress value={compliance.score} className="h-2" />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">App Description</span>
            {getStatusIcon(compliance.hasDescription)}
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Keywords</span>
            {getStatusIcon(compliance.hasKeywords)}
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Privacy Policy</span>
            {getStatusIcon(compliance.hasPrivacyPolicy)}
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Support Email</span>
            {getStatusIcon(compliance.hasSupportEmail)}
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Version Info</span>
            {getStatusIcon(compliance.hasVersion)}
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Age Rating</span>
            {getStatusIcon(compliance.hasAgeRating)}
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Permissions</span>
            {getStatusIcon(compliance.hasPermissions)}
          </div>
        </div>

        {!compliance.isCompliant && (
          <div className="flex items-center gap-2 p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-md">
            <AlertCircle className="h-4 w-4 text-yellow-600" />
            <span className="text-sm text-yellow-800 dark:text-yellow-200">
              Complete missing requirements to improve app store approval chances
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
