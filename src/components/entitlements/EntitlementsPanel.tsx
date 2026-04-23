/**
 * EntitlementsPanel — Displays a user's active service entitlements.
 * Used in client portal dashboard and settings.
 */

import React from 'react';
import { useEffectiveEntitlements } from '@/lib/entitlements/useEffectiveEntitlements';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap, Clock, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

export const EntitlementsPanel: React.FC = () => {
  const { activeEntitlements, isLoading, hasAnyService } = useEffectiveEntitlements();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-6">
          <p className="text-sm text-muted-foreground">Loading entitlements...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Zap className="h-4 w-4" />
          Active Services
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hasAnyService ? (
          <p className="text-sm text-muted-foreground">
            No active services. Explore our workspace offerings to get started.
          </p>
        ) : (
          <div className="space-y-3">
            {activeEntitlements.map((ent) => (
              <div key={ent.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium capitalize">
                    {ent.service_type.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {ent.period_end && (
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {format(new Date(ent.period_end), 'MMM d, yyyy')}
                    </span>
                  )}
                  <Badge variant="secondary" className="text-xs">
                    {ent.source || 'subscription'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EntitlementsPanel;
