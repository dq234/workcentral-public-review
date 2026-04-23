/**
 * Phase 2: Enterprise Security - Threat Intelligence Dashboard
 * 
 * Real-time threat monitoring interface with:
 * - Live watchlist screening results
 * - Criminal database integration status
 * - Active threat alerts and escalations
 * - Behavioral anomaly detection
 * - Emergency response controls
 */

import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, Users, Database, Activity, Phone, Lock, Eye, CheckCircle2, X, RefreshCw, Zap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { EnterpriseThreatIntelligence, ThreatAlert, ThreatSeverity, WatchlistSource } from '@/lib/security/EnterpriseThreatIntelligence';
import { VisitorManagementAI } from '@/lib/ai/AIService';

interface ThreatIntelligenceDashboardProps {
  onEmergencyLockdown?: () => void;
  onSecurityAlert?: (alert: ThreatAlert) => void;
}

export const ThreatIntelligenceDashboard: React.FC<ThreatIntelligenceDashboardProps> = ({
  onEmergencyLockdown,
  onSecurityAlert
}) => {
  // Core state
  const [threatIntelligence, setThreatIntelligence] = useState<EnterpriseThreatIntelligence | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [threatStats, setThreatStats] = useState<any>(null);
  const [activeAlerts, setActiveAlerts] = useState<ThreatAlert[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Dialog states
  const [selectedAlert, setSelectedAlert] = useState<ThreatAlert | null>(null);
  const [showEmergencyConfirm, setShowEmergencyConfirm] = useState(false);
  const [clearAlertDialog, setClearAlertDialog] = useState<{ show: boolean; alertId: string | null }>({
    show: false,
    alertId: null
  });
  const [clearReason, setClearReason] = useState('');

  // Real-time monitoring
  const [monitoringActive, setMonitoringActive] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  /**
   * Initialize threat intelligence system
   */
  useEffect(() => {
    initializeThreatSystem();
    
    // Set up real-time monitoring
    const monitorInterval = setInterval(() => {
      if (monitoringActive) {
        updateThreatData();
      }
    }, 5000); // Update every 5 seconds

    return () => clearInterval(monitorInterval);
  }, [monitoringActive]);

  /**
   * Initialize the threat intelligence system
   */
  const initializeThreatSystem = async () => {
    try {
      console.log('🛡️ Initializing Threat Intelligence Dashboard...');

      const aiService = new VisitorManagementAI();
      const threatSystem = new EnterpriseThreatIntelligence(aiService);
      
      setThreatIntelligence(threatSystem);
      
      // Load initial data
      await updateThreatData(threatSystem);
      
      setIsInitialized(true);
      console.log('✅ Threat Intelligence Dashboard ready');
    } catch (error) {
      console.error('❌ Failed to initialize threat intelligence:', error);
    }
  };

  /**
   * Update threat intelligence data
   */
  const updateThreatData = async (system?: EnterpriseThreatIntelligence) => {
    const threatSystem = system || threatIntelligence;
    if (!threatSystem) return;

    try {
      setIsRefreshing(true);
      
      const stats = threatSystem.getThreatStatistics();
      setThreatStats(stats);
      setActiveAlerts(stats.recentAlerts);
      setLastUpdate(new Date());
      
    } catch (error) {
      console.error('❌ Error updating threat data:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  /**
   * Handle emergency lockdown
   */
  const handleEmergencyLockdown = () => {
    console.log('🚨 EMERGENCY LOCKDOWN INITIATED');
    setShowEmergencyConfirm(false);
    
    if (onEmergencyLockdown) {
      onEmergencyLockdown();
    }
    
    // In production, this would:
    // - Lock all doors and elevators
    // - Contact emergency services
    // - Send facility-wide alerts
    // - Activate emergency protocols
  };

  /**
   * Clear threat alert
   */
  const handleClearAlert = async () => {
    if (!threatIntelligence || !clearAlertDialog.alertId || !clearReason.trim()) return;

    try {
      const success = await threatIntelligence.clearThreatAlert(clearAlertDialog.alertId, clearReason);
      
      if (success) {
        // Refresh data
        await updateThreatData();
        
        // Close dialog
        setClearAlertDialog({ show: false, alertId: null });
        setClearReason('');
        
        console.log('✅ Threat alert cleared successfully');
      }
    } catch (error) {
      console.error('❌ Error clearing threat alert:', error);
    }
  };

  /**
   * Get severity color for badges and indicators
   */
  const getSeverityColor = (severity: ThreatSeverity): string => {
    switch (severity) {
      case 'extreme': return 'bg-red-600 text-white';
      case 'critical': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-black';
      case 'low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  /**
   * Get connection status icon
   */
  const getConnectionIcon = (connected: boolean) => {
    return connected ? (
      <CheckCircle2 className="w-4 h-4 text-green-600" />
    ) : (
      <X className="w-4 h-4 text-red-600" />
    );
  };

  if (!isInitialized || !threatStats) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-x-2">
            <RefreshCw className="w-6 h-6 animate-spin" />
            <span>Initializing Threat Intelligence System...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            Threat Intelligence Center
          </h2>
          <p className="text-gray-600 text-sm">
            Real-time security monitoring and threat detection
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={monitoringActive ? "default" : "secondary"} className="flex items-center gap-1">
            <Activity className="w-3 h-3" />
            {monitoringActive ? 'LIVE' : 'PAUSED'}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => updateThreatData()}
            disabled={isRefreshing}
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowEmergencyConfirm(true)}
            className="flex items-center gap-1"
          >
            <Lock className="w-4 h-4" />
            Emergency Lockdown
          </Button>
        </div>
      </div>

      {/* Critical Alerts Banner */}
      {activeAlerts.some(alert => alert.severity === 'critical' || alert.severity === 'extreme') && (
        <Alert className="border-red-500 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800">CRITICAL SECURITY ALERT</AlertTitle>
          <AlertDescription className="text-red-700">
            {activeAlerts.filter(a => a.severity === 'critical' || a.severity === 'extreme').length} critical threat(s) detected. Immediate action required.
          </AlertDescription>
        </Alert>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Watchlist Entries</p>
                <p className="text-2xl font-bold">{threatStats.totalWatchlistEntries.toLocaleString()}</p>
              </div>
              <Database className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Threats</p>
                <p className="text-2xl font-bold text-red-600">{threatStats.activeThreats}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Database Connections</p>
                <p className="text-2xl font-bold">
                  {Object.values(threatStats.connectionStatus).filter(Boolean).length}/
                  {Object.keys(threatStats.connectionStatus).length}
                </p>
              </div>
              <Activity className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Last Updated</p>
                <p className="text-sm font-bold">{lastUpdate.toLocaleTimeString()}</p>
              </div>
              <RefreshCw className="w-8 h-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="alerts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="alerts">Active Threats</TabsTrigger>
          <TabsTrigger value="databases">Database Status</TabsTrigger>
          <TabsTrigger value="statistics">Analytics</TabsTrigger>
        </TabsList>

        {/* Active Threats Tab */}
        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Threat Alerts</CardTitle>
              <CardDescription>
                Real-time security threats requiring immediate attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activeAlerts.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Shield className="w-12 h-12 mx-auto mb-4 text-green-600" />
                  <p className="text-lg font-medium">All Clear</p>
                  <p className="text-sm">No active security threats detected</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => setSelectedAlert(alert)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getSeverityColor(alert.severity)}>
                              {alert.severity.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{alert.source.toUpperCase()}</Badge>
                            <span className="text-sm font-medium">{alert.confidence}% confidence</span>
                          </div>
                          
                          <h3 className="font-semibold text-lg mb-1">{alert.details.name}</h3>
                          
                          {alert.details.charges && alert.details.charges.length > 0 && (
                            <p className="text-sm text-red-600 mb-1">
                              <strong>Charges:</strong> {alert.details.charges.join(', ')}
                            </p>
                          )}
                          
                          {alert.details.riskFactors && alert.details.riskFactors.length > 0 && (
                            <p className="text-sm text-orange-600 mb-2">
                              <strong>Risk Factors:</strong> {alert.details.riskFactors.join(', ')}
                            </p>
                          )}
                          
                          <p className="text-xs text-gray-500">
                            Detected: {new Date(alert.timestamp).toLocaleString()}
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setClearAlertDialog({ show: true, alertId: alert.id });
                            }}
                          >
                            Clear
                          </Button>
                          {(alert.severity === 'critical' || alert.severity === 'extreme') && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowEmergencyConfirm(true);
                              }}
                            >
                              <Zap className="w-4 h-4" />
                              Emergency
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Database Status Tab */}
        <TabsContent value="databases" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>External Database Connections</CardTitle>
              <CardDescription>
                Status of connections to threat intelligence sources
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(threatStats.connectionStatus).map(([source, connected]) => (
                  <div key={source} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getConnectionIcon(Boolean(connected))}
                      <div>
                        <p className="font-medium capitalize">{source.replace(/([A-Z])/g, ' $1').trim()}</p>
                        <p className="text-sm text-gray-500">
                          {threatStats.threatsBySource[source] || 0} entries
                        </p>
                      </div>
                    </div>
                    <Badge variant={connected ? "default" : "destructive"}>
                      {connected ? 'Connected' : 'Offline'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="statistics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Threat Intelligence Analytics</CardTitle>
              <CardDescription>
                Security metrics and threat analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">Threat Sources Distribution</h3>
                  {Object.entries(threatStats.threatsBySource).map(([source, count]) => (
                    <div key={source} className="flex items-center justify-between mb-2">
                      <span className="capitalize">{source.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <div className="flex items-center space-x-2">
                        <Progress 
                          value={(Number(count) / Math.max(...Object.values(threatStats.threatsBySource).map(Number))) * 100} 
                          className="w-24" 
                        />
                        <span className="text-sm font-medium w-8 text-right">{count as React.ReactNode}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Alert Details Modal */}
      {selectedAlert && (
        <Dialog open={!!selectedAlert} onOpenChange={() => setSelectedAlert(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                Threat Alert Details
              </DialogTitle>
              <DialogDescription>
                Complete information about detected security threat
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={getSeverityColor(selectedAlert.severity)}>
                  {selectedAlert.severity.toUpperCase()}
                </Badge>
                <Badge variant="outline">{selectedAlert.source.toUpperCase()}</Badge>
                <span className="text-sm font-medium">{selectedAlert.confidence}% confidence</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold">Person Details</h3>
                  <p><strong>Name:</strong> {selectedAlert.details.name}</p>
                  {selectedAlert.details.aliases && selectedAlert.details.aliases.length > 0 && (
                    <p><strong>Aliases:</strong> {selectedAlert.details.aliases.join(', ')}</p>
                  )}
                </div>
                
                <div>
                  <h3 className="font-semibold">Detection Info</h3>
                  <p><strong>Detected:</strong> {new Date(selectedAlert.timestamp).toLocaleString()}</p>
                  <p><strong>Status:</strong> {selectedAlert.status.toUpperCase()}</p>
                </div>
              </div>
              
              {selectedAlert.details.charges && selectedAlert.details.charges.length > 0 && (
                <div>
                  <h3 className="font-semibold text-red-600">Criminal Charges</h3>
                  <ul className="list-disc list-inside text-sm">
                    {selectedAlert.details.charges.map((charge, index) => (
                      <li key={index}>{charge}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {selectedAlert.details.riskFactors && selectedAlert.details.riskFactors.length > 0 && (
                <div>
                  <h3 className="font-semibold text-orange-600">Risk Factors</h3>
                  <ul className="list-disc list-inside text-sm">
                    {selectedAlert.details.riskFactors.map((factor, index) => (
                      <li key={index}>{factor}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {selectedAlert.actionTaken.length > 0 && (
                <div>
                  <h3 className="font-semibold">Actions Taken</h3>
                  <div className="flex flex-wrap gap-1">
                    {selectedAlert.actionTaken.map((action, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {action.replace(/_/g, ' ').toUpperCase()}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedAlert(null)}>
                Close
              </Button>
              <Button 
                variant="destructive"
                onClick={() => {
                  setClearAlertDialog({ show: true, alertId: selectedAlert.id });
                  setSelectedAlert(null);
                }}
              >
                Clear Alert
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Emergency Lockdown Confirmation */}
      <Dialog open={showEmergencyConfirm} onOpenChange={setShowEmergencyConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Lock className="w-5 h-5" />
              Emergency Facility Lockdown
            </DialogTitle>
            <DialogDescription>
              This will immediately lock down the entire facility. All doors, elevators, and access points will be secured.
              Emergency services will be notified automatically.
            </DialogDescription>
          </DialogHeader>
          
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Warning</AlertTitle>
            <AlertDescription>
              This action cannot be undone without manual override by authorized personnel.
            </AlertDescription>
          </Alert>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEmergencyConfirm(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleEmergencyLockdown}>
              <Lock className="w-4 h-4 mr-1" />
              Initiate Lockdown
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Clear Alert Dialog */}
      <Dialog open={clearAlertDialog.show} onOpenChange={(open) => setClearAlertDialog({ show: open, alertId: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear Security Alert</DialogTitle>
            <DialogDescription>
              Provide a reason for clearing this security alert. This action will be logged for audit purposes.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <Textarea
              placeholder="Enter reason for clearing this alert..."
              value={clearReason}
              onChange={(e) => setClearReason(e.target.value)}
              rows={3}
            />
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setClearAlertDialog({ show: false, alertId: null });
                setClearReason('');
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleClearAlert}
              disabled={!clearReason.trim()}
            >
              Clear Alert
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ThreatIntelligenceDashboard;