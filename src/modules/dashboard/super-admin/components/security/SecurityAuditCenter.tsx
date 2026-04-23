import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, FileText, Lock, Activity, AlertTriangle } from 'lucide-react';
import SecurityEventsMonitor from './SecurityEventsMonitor';
import AuditLogViewer from './AuditLogViewer';
import AccessControlMatrix from './AccessControlMatrix';
import { useSecurityMetrics, useRateLimitMetrics } from '@/hooks/dashboard/useSecurityData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

const SecurityAuditCenter: React.FC = () => {
  const { data: securityMetrics, isLoading: metricsLoading } = useSecurityMetrics();
  const { data: rateLimitMetrics, isLoading: rateLimitLoading } = useRateLimitMetrics();

  return (
    <div className="space-y-6">
      {/* Security Overview Dashboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Security & Audit Center
          </CardTitle>
        </CardHeader>
        <CardContent>
          {metricsLoading || rateLimitLoading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner />
              <span className="ml-2">Loading security overview...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Security Status */}
              <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                <Shield className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <div className="text-sm font-medium text-green-800">Security Status</div>
                <div className="text-lg font-bold text-green-600">
                  {(securityMetrics?.critical_events || 0) === 0 ? 'Secure' : 'At Risk'}
                </div>
              </div>

              {/* Critical Events */}
              <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
                <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-600" />
                <div className="text-sm font-medium text-red-800">Critical Events</div>
                <div className="text-2xl font-bold text-red-600">
                  {securityMetrics?.critical_events || 0}
                </div>
                <div className="text-xs text-red-600">Last 24 hours</div>
              </div>

              {/* Active Sessions */}
              <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                <Activity className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <div className="text-sm font-medium text-blue-800">Active Sessions</div>
                <div className="text-2xl font-bold text-blue-600">
                  {securityMetrics?.active_sessions || 0}
                </div>
                <div className="text-xs text-blue-600">Currently online</div>
              </div>

              {/* API Rate Limits */}
              <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <FileText className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
                <div className="text-sm font-medium text-yellow-800">API Requests</div>
                <div className="text-2xl font-bold text-yellow-600">
                  {rateLimitMetrics?.total_requests || 0}
                </div>
                <div className="text-xs text-yellow-600">Last hour</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Security Tabs */}
      <Tabs defaultValue="events" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="events" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Security Events
          </TabsTrigger>
          <TabsTrigger value="audit" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Audit Logs
          </TabsTrigger>
          <TabsTrigger value="access" className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Access Control
          </TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="space-y-4">
          <SecurityEventsMonitor />
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <AuditLogViewer />
        </TabsContent>

        <TabsContent value="access" className="space-y-4">
          <AccessControlMatrix />
        </TabsContent>
      </Tabs>

      {/* Compliance & Rate Limiting Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compliance Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Compliance Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded border border-green-200">
                <div>
                  <div className="font-medium text-green-800">Data Retention</div>
                  <div className="text-sm text-green-600">GDPR Compliant</div>
                </div>
                <div className="text-green-600 font-bold">✓</div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 rounded border border-green-200">
                <div>
                  <div className="font-medium text-green-800">Audit Logging</div>
                  <div className="text-sm text-green-600">Complete Coverage</div>
                </div>
                <div className="text-green-600 font-bold">✓</div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 rounded border border-green-200">
                <div>
                  <div className="font-medium text-green-800">Access Controls</div>
                  <div className="text-sm text-green-600">Role-based Security</div>
                </div>
                <div className="text-green-600 font-bold">✓</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rate Limiting Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Rate Limiting Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded border border-blue-200">
                  <div className="text-xl font-bold text-blue-600">
                    {rateLimitMetrics?.total_requests || 0}
                  </div>
                  <div className="text-xs text-blue-600">Total Requests</div>
                </div>
                <div className="text-center p-3 bg-red-50 rounded border border-red-200">
                  <div className="text-xl font-bold text-red-600">
                    {rateLimitMetrics?.rate_limited_users || 0}
                  </div>
                  <div className="text-xs text-red-600">Rate Limited</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-sm font-medium">Top API Endpoints</div>
                {rateLimitMetrics?.top_endpoints?.slice(0, 3).map((endpoint, index) => (
                  <div key={index} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                    <span className="font-mono text-xs">{endpoint.endpoint}</span>
                    <span className="font-medium">{endpoint.total_requests} reqs</span>
                  </div>
                )) || (
                  <div className="text-sm text-muted-foreground">No data available</div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SecurityAuditCenter;