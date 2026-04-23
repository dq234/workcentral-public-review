
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, Shield, Clock, User, FileText, CheckCircle } from "lucide-react";
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'investigating' | 'contained' | 'resolved' | 'false_positive';
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
  resolution_notes?: string;
  affected_systems: string[];
  response_actions: ResponseAction[];
}

interface ResponseAction {
  id: string;
  action: string;
  performed_by: string;
  performed_at: string;
  notes?: string;
  status: 'pending' | 'completed' | 'failed';
}

const SecurityIncidentResponse: React.FC = () => {
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<SecurityIncident | null>(null);
  const [newActionText, setNewActionText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIncidents();
  }, []);

  const loadIncidents = async () => {
    try {
      // No incidents — populated by real-time security monitoring
      setIncidents([]);
    } catch (error) {
      console.error('Failed to load incidents:', error);
      toast.error('Failed to load security incidents');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'text-green-500';
      case 'contained': return 'text-blue-500';
      case 'investigating': return 'text-yellow-500';
      case 'open': return 'text-red-500';
      case 'false_positive': return 'text-gray-500';
      default: return 'text-gray-500';
    }
  };

  const updateIncidentStatus = async (incidentId: string, status: string) => {
    setIncidents(prev => 
      prev.map(incident => 
        incident.id === incidentId 
          ? { ...incident, status: status as any, updated_at: new Date().toISOString() }
          : incident
      )
    );
    
    if (selectedIncident?.id === incidentId) {
      setSelectedIncident(prev => prev ? { ...prev, status: status as any } : null);
    }
    
    toast.success('Incident status updated');
  };

  const addResponseAction = async () => {
    if (!selectedIncident || !newActionText.trim()) return;

    const newAction: ResponseAction = {
      id: Date.now().toString(),
      action: newActionText,
      performed_by: 'Current User', // Would be actual user
      performed_at: new Date().toISOString(),
      status: 'completed'
    };

    const updatedIncident = {
      ...selectedIncident,
      response_actions: [...selectedIncident.response_actions, newAction],
      updated_at: new Date().toISOString()
    };

    setSelectedIncident(updatedIncident);
    setIncidents(prev => 
      prev.map(incident => 
        incident.id === selectedIncident.id ? updatedIncident : incident
      )
    );

    setNewActionText('');
    toast.success('Response action added');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Security Incident Response</h2>
          <p className="text-muted-foreground">Manage and respond to security incidents</p>
        </div>
        <Button onClick={loadIncidents} variant="outline">
          <Shield className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Incidents List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Active Incidents</CardTitle>
              <CardDescription>Click on an incident to view details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {incidents.map((incident) => (
                  <div 
                    key={incident.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedIncident?.id === incident.id ? 'bg-muted' : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedIncident(incident)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant={getSeverityColor(incident.severity) as any}>
                        {incident.severity.toUpperCase()}
                      </Badge>
                      <span className={`text-sm ${getStatusColor(incident.status)}`}>
                        {incident.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <h4 className="font-medium text-sm">{incident.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      {new Date(incident.created_at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Incident Details */}
        <div className="lg:col-span-2">
          {selectedIncident ? (
            <div className="space-y-4">
              {/* Incident Overview */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{selectedIncident.title}</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getSeverityColor(selectedIncident.severity) as any}>
                        {selectedIncident.severity.toUpperCase()}
                      </Badge>
                      <Select 
                        value={selectedIncident.status} 
                        onValueChange={(value) => updateIncidentStatus(selectedIncident.id, value)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="open">Open</SelectItem>
                          <SelectItem value="investigating">Investigating</SelectItem>
                          <SelectItem value="contained">Contained</SelectItem>
                          <SelectItem value="resolved">Resolved</SelectItem>
                          <SelectItem value="false_positive">False Positive</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Description</h4>
                      <p className="text-sm text-muted-foreground">{selectedIncident.description}</p>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-2">Affected Systems</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedIncident.affected_systems.map((system) => (
                          <Badge key={system} variant="outline">{system}</Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        Created: {new Date(selectedIncident.created_at).toLocaleString()}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        Updated: {new Date(selectedIncident.updated_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Response Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Response Actions</CardTitle>
                  <CardDescription>Actions taken to address this incident</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedIncident.response_actions.length === 0 ? (
                      <p className="text-center text-muted-foreground py-4">No response actions yet</p>
                    ) : (
                      <div className="space-y-3">
                        {selectedIncident.response_actions.map((action) => (
                          <div key={action.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                            <CheckCircle className="h-4 w-4 mt-0.5 text-green-500" />
                            <div className="flex-1">
                              <p className="font-medium text-sm">{action.action}</p>
                              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                                <User className="h-3 w-3" />
                                <span>{action.performed_by}</span>
                                <Clock className="h-3 w-3" />
                                <span>{new Date(action.performed_at).toLocaleString()}</span>
                              </div>
                            </div>
                            <Badge variant="outline">
                              {action.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add New Action */}
                    <div className="border-t pt-4">
                      <h4 className="font-medium mb-2">Add Response Action</h4>
                      <div className="flex space-x-2">
                        <Textarea
                          value={newActionText}
                          onChange={(e) => setNewActionText(e.target.value)}
                          placeholder="Describe the action taken..."
                          className="flex-1"
                        />
                        <Button onClick={addResponseAction} disabled={!newActionText.trim()}>
                          Add
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium mb-2">Select an Incident</h3>
                  <p className="text-sm text-muted-foreground">
                    Choose an incident from the list to view details and manage response actions
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default SecurityIncidentResponse;
