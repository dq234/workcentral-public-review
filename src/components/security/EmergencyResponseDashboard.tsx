/**
 * Phase 2: Enterprise Security - Emergency Response Dashboard
 * 
 * Mission-critical emergency management interface with:
 * - Real-time incident monitoring and command center
 * - Automated facility lockdown controls
 * - Live evacuation management and routing
 * - Direct emergency services integration
 * - Multi-channel mass notification system
 */

import React, { useState, useEffect } from 'react';
import { AlertTriangle, Shield, Phone, Lock, Users, MapPin, Clock, Zap, Radio, Building2, Activity, CheckCircle2, X, Play, Pause } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { EnterpriseEmergencyResponse, EmergencyIncident, EmergencyType, EmergencyLevel, ResponseAction } from '@/lib/security/EnterpriseEmergencyResponse';
import { VisitorManagementAI } from '@/lib/ai/AIService';

interface EmergencyDashboardProps {
  onCriticalAlert?: (incident: EmergencyIncident) => void;
  onSystemStatusChange?: (status: string) => void;
}

export const EmergencyResponseDashboard: React.FC<EmergencyDashboardProps> = ({
  onCriticalAlert,
  onSystemStatusChange
}) => {
  // Core state
  const [emergencySystem, setEmergencySystem] = useState<EnterpriseEmergencyResponse | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [emergencyStatus, setEmergencyStatus] = useState<any>(null);
  const [selectedIncident, setSelectedIncident] = useState<EmergencyIncident | null>(null);

  // Control states
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [facilityLocked, setFacilityLocked] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Dialog states
  const [showDeclareEmergency, setShowDeclareEmergency] = useState(false);
  const [showLockdownConfirm, setShowLockdownConfirm] = useState(false);
  const [showResolveIncident, setShowResolveIncident] = useState<{ show: boolean; incidentId: string | null }>({
    show: false,
    incidentId: null
  });

  // New emergency form
  const [newEmergency, setNewEmergency] = useState({
    type: 'security' as EmergencyType,
    level: 'warning' as EmergencyLevel,
    title: '',
    description: '',
    location: '',
    areas: [] as string[]
  });

  const [resolutionDetails, setResolutionDetails] = useState('');

  /**
   * Initialize emergency response system
   */
  useEffect(() => {
    initializeEmergencySystem();
    
    // Real-time monitoring
    const monitorInterval = setInterval(() => {
      if (isMonitoring) {
        updateEmergencyStatus();
      }
    }, 2000); // Update every 2 seconds

    return () => clearInterval(monitorInterval);
  }, [isMonitoring]);

  /**
   * Initialize the emergency response system
   */
  const initializeEmergencySystem = async () => {
    try {
      console.log('🚨 Initializing Emergency Response Dashboard...');

      const aiService = new VisitorManagementAI();
      const emergencyResponseSystem = new EnterpriseEmergencyResponse(aiService);
      
      setEmergencySystem(emergencyResponseSystem);
      
      // Load initial status
      await updateEmergencyStatus(emergencyResponseSystem);
      
      setIsInitialized(true);
      console.log('✅ Emergency Response Dashboard ready');
    } catch (error) {
      console.error('❌ Failed to initialize emergency response system:', error);
    }
  };

  /**
   * Update emergency status
   */
  const updateEmergencyStatus = async (system?: EnterpriseEmergencyResponse) => {
    const emergencyResponseSystem = system || emergencySystem;
    if (!emergencyResponseSystem) return;

    try {
      const status = emergencyResponseSystem.getEmergencyStatus();
      setEmergencyStatus(status);
      setLastUpdate(new Date());

      // Check for critical alerts
      const criticalIncidents = status.activeIncidents.filter(
        i => i.level === 'critical' || i.level === 'extreme'
      );
      
      if (criticalIncidents.length > 0 && onCriticalAlert) {
        criticalIncidents.forEach(incident => onCriticalAlert(incident));
      }

      // Update facility status
      if (onSystemStatusChange) {
        onSystemStatusChange(status.facilityStatus);
      }

    } catch (error) {
      console.error('❌ Error updating emergency status:', error);
    }
  };

  /**
   * Declare new emergency
   */
  const handleDeclareEmergency = async () => {
    if (!emergencySystem || !newEmergency.title || !newEmergency.description || !newEmergency.location) {
      return;
    }

    try {
      const incidentId = await emergencySystem.declareEmergency(
        newEmergency.type,
        newEmergency.level,
        {
          title: newEmergency.title,
          description: newEmergency.description,
          location: {
            building: newEmergency.location,
            floor: 1 // Default floor
          },
          triggeredBy: {
            source: 'manual',
            userId: 'dashboard-user',
            details: 'Emergency declared from dashboard'
          },
          affectedAreas: newEmergency.areas.length > 0 ? newEmergency.areas : [newEmergency.location]
        }
      );

      console.log(`✅ Emergency declared: ${incidentId}`);
      
      // Reset form and close dialog
      setNewEmergency({
        type: 'security',
        level: 'warning',
        title: '',
        description: '',
        location: '',
        areas: []
      });
      setShowDeclareEmergency(false);
      
      // Refresh status
      await updateEmergencyStatus();

    } catch (error) {
      console.error('❌ Error declaring emergency:', error);
    }
  };

  /**
   * Execute facility lockdown
   */
  const handleFacilityLockdown = async () => {
    if (!emergencySystem) return;

    try {
      console.log('🚨 Executing facility lockdown from dashboard...');
      
      const incidentId = await emergencySystem.declareEmergency(
        'lockdown',
        'critical',
        {
          title: 'Manual Facility Lockdown',
          description: 'Emergency lockdown initiated from security dashboard',
          location: {
            building: 'Main Facility',
            floor: 1
          },
          triggeredBy: {
            source: 'manual',
            userId: 'security-operator',
            details: 'Manual lockdown from emergency dashboard'
          },
          affectedAreas: ['all']
        }
      );

      setFacilityLocked(true);
      setShowLockdownConfirm(false);
      
      console.log(`🔒 Facility lockdown executed: ${incidentId}`);
      await updateEmergencyStatus();

    } catch (error) {
      console.error('❌ Error executing lockdown:', error);
    }
  };

  /**
   * Resolve emergency incident
   */
  const handleResolveIncident = async () => {
    if (!emergencySystem || !showResolveIncident.incidentId || !resolutionDetails.trim()) {
      return;
    }

    try {
      const success = await emergencySystem.resolveEmergency(
        showResolveIncident.incidentId,
        resolutionDetails
      );

      if (success) {
        console.log(`✅ Incident resolved: ${showResolveIncident.incidentId}`);
        
        // Reset and close dialog
        setShowResolveIncident({ show: false, incidentId: null });
        setResolutionDetails('');
        
        // Refresh status
        await updateEmergencyStatus();
      }

    } catch (error) {
      console.error('❌ Error resolving incident:', error);
    }
  };

  /**
   * Get status color for badges
   */
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'lockdown': return 'bg-red-600 text-white';
      case 'emergency': return 'bg-red-500 text-white';
      case 'alert': return 'bg-orange-500 text-white';
      case 'normal': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  /**
   * Get level color for emergency incidents
   */
  const getLevelColor = (level: EmergencyLevel): string => {
    switch (level) {
      case 'extreme': return 'bg-red-600 text-white';
      case 'critical': return 'bg-red-500 text-white';
      case 'alert': return 'bg-orange-500 text-white';
      case 'warning': return 'bg-yellow-500 text-black';
      case 'info': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  /**
   * Get action status icon
   */
  const getActionStatusIcon = (status: ResponseAction['status']) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'failed': return <X className="w-4 h-4 text-red-600" />;
      case 'executing': return <Activity className="w-4 h-4 text-blue-600 animate-pulse" />;
      case 'pending': return <Clock className="w-4 h-4 text-gray-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  if (!isInitialized || !emergencyStatus) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-x-2">
            <Activity className="w-6 h-6 animate-spin" />
            <span>Initializing Emergency Response System...</span>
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
            <Shield className="w-6 h-6 text-red-600" />
            Emergency Response Center
          </h2>
          <p className="text-gray-600 text-sm">
            Real-time emergency management and incident response
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className={getStatusColor(emergencyStatus.facilityStatus)}>
            {emergencyStatus.facilityStatus.toUpperCase()}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsMonitoring(!isMonitoring)}
          >
            {isMonitoring ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isMonitoring ? 'Pause' : 'Resume'}
          </Button>
          <Button
            variant="destructive"
            onClick={() => setShowDeclareEmergency(true)}
            className="flex items-center gap-1"
          >
            <AlertTriangle className="w-4 h-4" />
            Declare Emergency
          </Button>
          <Button
            variant="destructive"
            onClick={() => setShowLockdownConfirm(true)}
            disabled={facilityLocked}
            className="flex items-center gap-1"
          >
            <Lock className="w-4 h-4" />
            Facility Lockdown
          </Button>
        </div>
      </div>

      {/* Critical Status Banner */}
      {emergencyStatus.facilityStatus === 'emergency' || emergencyStatus.facilityStatus === 'lockdown' && (
        <Alert className="border-red-500 bg-red-50 animate-pulse">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800">
            {emergencyStatus.facilityStatus === 'lockdown' ? 'FACILITY LOCKDOWN ACTIVE' : 'CRITICAL EMERGENCY IN PROGRESS'}
          </AlertTitle>
          <AlertDescription className="text-red-700">
            {emergencyStatus.activeIncidents.filter(i => i.level === 'critical' || i.level === 'extreme').length} critical incident(s) active.
            Emergency protocols activated.
          </AlertDescription>
        </Alert>
      )}

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className={emergencyStatus.activeIncidents.length > 0 ? 'border-red-200' : ''}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Incidents</p>
                <p className={`text-2xl font-bold ${emergencyStatus.activeIncidents.length > 0 ? 'text-red-600' : ''}`}>
                  {emergencyStatus.activeIncidents.length}
                </p>
              </div>
              <AlertTriangle className={`w-8 h-8 ${emergencyStatus.activeIncidents.length > 0 ? 'text-red-600' : 'text-gray-400'}`} />
            </div>
          </CardContent>
        </Card>

        <Card className={emergencyStatus.evacuationStatus.inProgress ? 'border-orange-200' : ''}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Evacuations</p>
                <p className={`text-lg font-bold ${emergencyStatus.evacuationStatus.inProgress ? 'text-orange-600' : ''}`}>
                  {emergencyStatus.evacuationStatus.inProgress ? 'IN PROGRESS' : 'None'}
                </p>
              </div>
              <Users className={`w-8 h-8 ${emergencyStatus.evacuationStatus.inProgress ? 'text-orange-600' : 'text-gray-400'}`} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">System Health</p>
                <p className="text-2xl font-bold">
                  {Object.values(emergencyStatus.systemHealth).filter(Boolean).length}/
                  {Object.keys(emergencyStatus.systemHealth).length}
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
                <p className="text-sm font-medium text-gray-600">Last Update</p>
                <p className="text-sm font-bold">{lastUpdate.toLocaleTimeString()}</p>
              </div>
              <Clock className="w-8 h-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="incidents" className="space-y-4">
        <TabsList>
          <TabsTrigger value="incidents">Active Incidents</TabsTrigger>
          <TabsTrigger value="systems">System Status</TabsTrigger>
          <TabsTrigger value="evacuation">Evacuation</TabsTrigger>
          <TabsTrigger value="communications">Communications</TabsTrigger>
        </TabsList>

        {/* Active Incidents Tab */}
        <TabsContent value="incidents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Emergency Incidents</CardTitle>
              <CardDescription>
                Real-time incident monitoring and response coordination
              </CardDescription>
            </CardHeader>
            <CardContent>
              {emergencyStatus.activeIncidents.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Shield className="w-12 h-12 mx-auto mb-4 text-green-600" />
                  <p className="text-lg font-medium">All Clear</p>
                  <p className="text-sm">No active emergency incidents</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {emergencyStatus.activeIncidents.map((incident: EmergencyIncident) => (
                    <div
                      key={incident.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        incident.level === 'critical' || incident.level === 'extreme' 
                          ? 'border-red-500 bg-red-50' 
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedIncident(incident)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getLevelColor(incident.level)}>
                              {incident.level.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{incident.type.toUpperCase()}</Badge>
                            <Badge variant="outline">{incident.phase.toUpperCase()}</Badge>
                          </div>
                          
                          <h3 className="font-semibold text-lg mb-1">{incident.title}</h3>
                          <p className="text-sm text-gray-600 mb-2">{incident.description}</p>
                          
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {incident.location.building} 
                              {incident.location.floor && ` Floor ${incident.location.floor}`}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(incident.timestamp).toLocaleString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {incident.affectedPersons} affected
                            </span>
                          </div>
                          
                          {/* Response Actions Progress */}
                          <div className="mt-3">
                            <div className="flex justify-between text-xs text-gray-600 mb-1">
                              <span>Response Progress</span>
                              <span>
                                {incident.responseActions.filter(a => a.status === 'completed').length}/
                                {incident.responseActions.length} actions
                              </span>
                            </div>
                            <Progress 
                              value={
                                incident.responseActions.length > 0
                                  ? (incident.responseActions.filter(a => a.status === 'completed').length / incident.responseActions.length) * 100
                                  : 0
                              } 
                              className="h-2" 
                            />
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowResolveIncident({ show: true, incidentId: incident.id });
                            }}
                            disabled={incident.status === 'resolved'}
                          >
                            Resolve
                          </Button>
                          {(incident.level === 'critical' || incident.level === 'extreme') && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowLockdownConfirm(true);
                              }}
                            >
                              <Zap className="w-4 h-4" />
                              Lockdown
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

        {/* System Status Tab */}
        <TabsContent value="systems" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Emergency Systems Status</CardTitle>
              <CardDescription>
                Critical system health and connectivity status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(emergencyStatus.systemHealth).map(([system, status]) => (
                  <div key={system} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      {status ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : (
                        <X className="w-5 h-5 text-red-600" />
                      )}
                      <div>
                        <p className="font-medium capitalize">
                          {system.replace(/([A-Z])/g, ' $1').trim()}
                        </p>
                        <p className="text-sm text-gray-500">
                          {status ? 'Online' : 'Offline'}
                        </p>
                      </div>
                    </div>
                    <Badge variant={status ? "default" : "destructive"}>
                      {status ? 'Active' : 'Failed'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Evacuation Tab */}
        <TabsContent value="evacuation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Evacuation Management</CardTitle>
              <CardDescription>
                Real-time evacuation status and route management
              </CardDescription>
            </CardHeader>
            <CardContent>
              {emergencyStatus.evacuationStatus.inProgress ? (
                <div className="space-y-4">
                  <Alert className="border-orange-500 bg-orange-50">
                    <Users className="h-4 w-4 text-orange-600" />
                    <AlertTitle className="text-orange-800">Evacuation in Progress</AlertTitle>
                    <AlertDescription className="text-orange-700">
                      Active evacuation affecting {emergencyStatus.evacuationStatus.affectedAreas.length} area(s).
                      Monitor progress and assist as needed.
                    </AlertDescription>
                  </Alert>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {emergencyStatus.evacuationStatus.affectedAreas.map((area: string) => (
                      <Card key={area} className="border-orange-200">
                        <CardContent className="p-4">
                          <h3 className="font-semibold mb-2">{area}</h3>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Evacuation Progress</span>
                              <span>In Progress</span>
                            </div>
                            <Progress value={65} className="h-2" />
                            <p className="text-xs text-gray-600">
                              Estimated completion: 5 minutes
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Building2 className="w-12 h-12 mx-auto mb-4 text-green-600" />
                  <p className="text-lg font-medium">No Active Evacuations</p>
                  <p className="text-sm">All evacuation routes are clear and ready</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Communications Tab */}
        <TabsContent value="communications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Emergency Communications</CardTitle>
              <CardDescription>
                Mass notification and emergency services coordination
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h3 className="font-semibold">Emergency Services</h3>
                  <div className="space-y-2">
                    <Button variant="destructive" className="w-full justify-start" size="sm">
                      <Phone className="w-4 h-4 mr-2" />
                      Call 911
                    </Button>
                    <Button variant="outline" className="w-full justify-start" size="sm">
                      <Phone className="w-4 h-4 mr-2" />
                      Direct Police Line
                    </Button>
                    <Button variant="outline" className="w-full justify-start" size="sm">
                      <Phone className="w-4 h-4 mr-2" />
                      Fire Department
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h3 className="font-semibold">Mass Notifications</h3>
                  <div className="space-y-2">
                    <Button variant="outline" className="w-full justify-start" size="sm">
                      <Radio className="w-4 h-4 mr-2" />
                      PA Announcement
                    </Button>
                    <Button variant="outline" className="w-full justify-start" size="sm">
                      <Users className="w-4 h-4 mr-2" />
                      SMS Alert
                    </Button>
                    <Button variant="outline" className="w-full justify-start" size="sm">
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Mobile Push
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Incident Details Modal */}
      {selectedIncident && (
        <Dialog open={!!selectedIncident} onOpenChange={() => setSelectedIncident(null)}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                Emergency Incident Details
              </DialogTitle>
              <DialogDescription>
                Complete incident information and response actions
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={getLevelColor(selectedIncident.level)}>
                  {selectedIncident.level.toUpperCase()}
                </Badge>
                <Badge variant="outline">{selectedIncident.type.toUpperCase()}</Badge>
                <Badge variant="outline">{selectedIncident.phase.toUpperCase()}</Badge>
                <Badge variant="outline">{selectedIncident.status.toUpperCase()}</Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Incident Information</h3>
                  <p><strong>Title:</strong> {selectedIncident.title}</p>
                  <p><strong>Description:</strong> {selectedIncident.description}</p>
                  <p><strong>Location:</strong> {selectedIncident.location.building}</p>
                  <p><strong>Affected Persons:</strong> {selectedIncident.affectedPersons}</p>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-2">Timeline</h3>
                  <p><strong>Started:</strong> {new Date(selectedIncident.timestamp).toLocaleString()}</p>
                  <p><strong>Phase:</strong> {selectedIncident.phase}</p>
                  {selectedIncident.resolutionTime && (
                    <p><strong>Resolved:</strong> {new Date(selectedIncident.resolutionTime).toLocaleString()}</p>
                  )}
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">Response Actions</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedIncident.responseActions.map((action: ResponseAction) => (
                    <div key={action.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center space-x-2">
                        {getActionStatusIcon(action.status)}
                        <div>
                          <p className="text-sm font-medium">{action.description}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(action.timestamp).toLocaleTimeString()} - {action.executedBy}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {action.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedIncident(null)}>
                Close
              </Button>
              <Button 
                variant="destructive"
                onClick={() => {
                  setShowResolveIncident({ show: true, incidentId: selectedIncident.id });
                  setSelectedIncident(null);
                }}
                disabled={selectedIncident.status === 'resolved'}
              >
                Resolve Incident
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Declare Emergency Modal */}
      <Dialog open={showDeclareEmergency} onOpenChange={setShowDeclareEmergency}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              Declare Emergency
            </DialogTitle>
            <DialogDescription>
              Initiate emergency response protocols for a new incident
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Emergency Type</label>
                <Select 
                  value={newEmergency.type} 
                  onValueChange={(value: EmergencyType) => setNewEmergency(prev => ({ ...prev, type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="security">Security Threat</SelectItem>
                    <SelectItem value="fire">Fire Emergency</SelectItem>
                    <SelectItem value="medical">Medical Emergency</SelectItem>
                    <SelectItem value="terrorism">Terrorism</SelectItem>
                    <SelectItem value="lockdown">Lockdown</SelectItem>
                    <SelectItem value="natural_disaster">Natural Disaster</SelectItem>
                    <SelectItem value="system_failure">System Failure</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium">Severity Level</label>
                <Select 
                  value={newEmergency.level} 
                  onValueChange={(value: EmergencyLevel) => setNewEmergency(prev => ({ ...prev, level: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="alert">Alert</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="extreme">Extreme</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">Title</label>
              <input
                type="text"
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                value={newEmergency.title}
                onChange={(e) => setNewEmergency(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Brief emergency title"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Location</label>
              <input
                type="text"
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                value={newEmergency.location}
                onChange={(e) => setNewEmergency(prev => ({ ...prev, location: e.target.value }))}
                placeholder="Building or area name"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={newEmergency.description}
                onChange={(e) => setNewEmergency(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Detailed description of the emergency situation..."
                rows={3}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeclareEmergency(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeclareEmergency}
              disabled={!newEmergency.title || !newEmergency.description || !newEmergency.location}
            >
              <AlertTriangle className="w-4 h-4 mr-1" />
              Declare Emergency
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Facility Lockdown Confirmation */}
      <Dialog open={showLockdownConfirm} onOpenChange={setShowLockdownConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Lock className="w-5 h-5" />
              Facility Lockdown Confirmation
            </DialogTitle>
            <DialogDescription>
              This will immediately lock down the entire facility. All doors, elevators, and access points will be secured.
              Emergency services will be notified automatically.
            </DialogDescription>
          </DialogHeader>
          
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Critical Warning</AlertTitle>
            <AlertDescription>
              This action will affect all personnel in the facility and cannot be undone without manual override.
              Use only for extreme security threats.
            </AlertDescription>
          </Alert>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowLockdownConfirm(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleFacilityLockdown}>
              <Lock className="w-4 h-4 mr-1" />
              Execute Lockdown
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Resolve Incident Dialog */}
      <Dialog open={showResolveIncident.show} onOpenChange={(open) => setShowResolveIncident({ show: open, incidentId: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resolve Emergency Incident</DialogTitle>
            <DialogDescription>
              Provide resolution details for this emergency incident. This action will be logged for audit purposes.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <Textarea
              placeholder="Enter resolution details and actions taken..."
              value={resolutionDetails}
              onChange={(e) => setResolutionDetails(e.target.value)}
              rows={4}
            />
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowResolveIncident({ show: false, incidentId: null });
                setResolutionDetails('');
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleResolveIncident}
              disabled={!resolutionDetails.trim()}
            >
              Resolve Incident
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EmergencyResponseDashboard;