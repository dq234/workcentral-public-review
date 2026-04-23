/**
 * Phase 2: Eligibility Checker Component
 * Learner-facing component to show eligibility status for jobs/internships
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  ArrowRight,
  Loader2,
  ShieldCheck,
  ShieldX
} from 'lucide-react';
import { useEligibilityCheck } from '../hooks/usePlacementData';
import type { EligibilityCheckResult } from '../types/placement';

const ruleTypeLabels: Record<string, string> = {
  course_completed: 'Complete required course',
  assessment_score_min: 'Achieve minimum assessment score',
  cohort_member: 'Be a member of required cohort',
  min_readiness_score: 'Reach minimum job readiness score',
  course_enrolled: 'Enroll in required course',
  certification_required: 'Obtain required certification'
};

interface Props {
  userId: string;
  targetType: 'job' | 'internship';
  targetId: string;
  targetTitle?: string;
  onApply?: () => void;
  showApplyButton?: boolean;
}

export default function EligibilityChecker({
  userId,
  targetType,
  targetId,
  targetTitle,
  onApply,
  showApplyButton = true
}: Props) {
  const { checkEligibility, checking } = useEligibilityCheck();
  const [result, setResult] = useState<EligibilityCheckResult | null>(null);
  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    const check = async () => {
      const eligibilityResult = await checkEligibility(userId, targetType, targetId);
      setResult(eligibilityResult);
      setHasChecked(true);
    };
    
    if (userId && targetId) {
      check();
    }
  }, [userId, targetType, targetId, checkEligibility]);

  if (checking || !hasChecked) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">Checking eligibility...</span>
        </CardContent>
      </Card>
    );
  }

  if (!result) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Unable to Check Eligibility</AlertTitle>
        <AlertDescription>
          There was an issue checking your eligibility. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  const hasUnmetMandatory = result.unmet_rules.some(r => r.is_mandatory);
  const hasUnmetOptional = result.unmet_rules.some(r => !r.is_mandatory);

  return (
    <Card className={result.eligible ? 'border-green-200 dark:border-green-800' : 'border-red-200 dark:border-red-800'}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          {result.eligible ? (
            <>
              <ShieldCheck className="h-5 w-5 text-green-600" />
              <span className="text-green-700 dark:text-green-400">You're Eligible!</span>
            </>
          ) : (
            <>
              <ShieldX className="h-5 w-5 text-red-600" />
              <span className="text-red-700 dark:text-red-400">Not Yet Eligible</span>
            </>
          )}
        </CardTitle>
        {targetTitle && (
          <p className="text-sm text-muted-foreground">
            Eligibility for: {targetTitle}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Requirements Met */}
        {result.met_rules.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-green-700 dark:text-green-400 flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" />
              Requirements Met
            </h4>
            <ul className="space-y-1">
              {result.met_rules.map((rule, idx) => (
                <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3 text-green-500" />
                  {ruleTypeLabels[rule.rule_type] || rule.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Requirements Not Met */}
        {result.unmet_rules.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-red-700 dark:text-red-400 flex items-center gap-1">
              <XCircle className="h-4 w-4" />
              Requirements Not Met
            </h4>
            <ul className="space-y-2">
              {result.unmet_rules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <XCircle className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                    rule.is_mandatory ? 'text-red-500' : 'text-yellow-500'
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span>{ruleTypeLabels[rule.rule_type] || rule.message}</span>
                      <Badge variant={rule.is_mandatory ? 'destructive' : 'secondary'} className="text-xs">
                        {rule.is_mandatory ? 'Required' : 'Optional'}
                      </Badge>
                    </div>
                    {rule.message && rule.message !== ruleTypeLabels[rule.rule_type] && (
                      <p className="text-xs text-muted-foreground mt-0.5">{rule.message}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Action Buttons */}
        {showApplyButton && (
          <div className="pt-2">
            {result.eligible ? (
              <Button onClick={onApply} className="w-full">
                Apply Now
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <div className="space-y-2">
                <Button variant="outline" disabled className="w-full">
                  Complete Requirements to Apply
                </Button>
                {!hasUnmetMandatory && hasUnmetOptional && (
                  <p className="text-xs text-center text-muted-foreground">
                    You can apply once you meet all mandatory requirements
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* No Rules Case */}
        {result.met_rules.length === 0 && result.unmet_rules.length === 0 && (
          <Alert>
            <CheckCircle2 className="h-4 w-4" />
            <AlertTitle>Open Application</AlertTitle>
            <AlertDescription>
              This {targetType} has no specific eligibility requirements. 
              You can apply directly.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
