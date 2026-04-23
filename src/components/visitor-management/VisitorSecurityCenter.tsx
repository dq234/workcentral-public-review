import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Camera, 
  UserX,
  FileText,
  Clock,
  MapPin
} from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';

export const VisitorSecurityCenter = () => {
  const { 
    securityChecks = [], 
    updateSecurityCheck, 
    isUpdatingSecurityCheck,
    getActiveVisitors 
  } = useReceptionData();

  const [activeTab, setActiveTab] = useState('alerts');
  const [selectedCheck, setSelectedCheck] = useState<any>(null);
  const [reviewNotes, setReviewNotes] = useState('');

  const activeVisitors = getActiveVisitors();
  const pendingChecks = securityChecks.filter(check => check.status === 'requires_review');
  const completedChecks = securityChecks.filter(check => check.status !== 'requires_review');

  const handleSecurityAction = (checkId: string, action: 'approve' | 'flag' | 'investigate') => {
    const updates = {
      status: action === 'approve' ? 'cleared' : action === 'flag' ? 'flagged' : 'under_investigation',
      review_notes: reviewNotes,
      reviewed_at: new Date().toISOString()
    };

    updateSecurityCheck({ id: checkId, updates });
    setReviewNotes('');
    setSelectedCheck(null);
  };

  const getSecurityLevelColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'cleared':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'flagged':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'under_investigation':
        return <Eye className="h-4 w-4 text-blue-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Security Center
          </h2>
          <p className="text-muted-foreground">Monitor and manage visitor security checks</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="bg-red-50">
            {pendingChecks.length} Alerts
          </Badge>
          <Badge variant="outline" className="bg-blue-50">
            {activeVisitors.length} Active Visitors
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                      <div>
                        <p className="text-sm font-medium">High Priority</p>
                        <p className="text-2xl font-bold">{pendingChecks.filter(c => typeof c.check_details === 'object' && c.check_details !== null && (c.check_details as any).priority === 'high').length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Under Review</p>
                <p className="text-2xl font-bold">{securityChecks.filter(c => c.status === 'under_investigation').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Cleared Today</p>
                <p className="text-2xl font-bold">{completedChecks.filter(c => 
                  new Date(c.created_at).toDateString() === new Date().toDateString()
                ).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <UserX className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm font-medium">Flagged</p>
                <p className="text-2xl font-bold">{securityChecks.filter(c => c.status === 'flagged').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="alerts">Security Alerts</TabsTrigger>
          <TabsTrigger value="monitoring">Live Monitoring</TabsTrigger>
          <TabsTrigger value="history">Security History</TabsTrigger>
        </TabsList>

        <TabsContent value="alerts" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Alerts Requiring Attention</CardTitle>
            </CardHeader>
            <CardContent>
              {pendingChecks.length === 0 ? (
                <div className="text-center py-8">
                  <Shield className="h-12 w-12 mx-auto text-green-600 mb-4" />
                  <p className="text-muted-foreground">No security alerts - All clear!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingChecks.map((check) => (
                    <div key={check.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">{typeof check.check_details === 'object' && check.check_details !== null ? (check.check_details as any).visitor_name || 'Unknown Visitor' : 'Unknown Visitor'}</h4>
                          <p className="text-sm text-muted-foreground">Check Type: {check.check_type}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getSecurityLevelColor(typeof check.check_details === 'object' && check.check_details !== null ? (check.check_details as any).security_level || 'medium' : 'medium')}>
                            {typeof check.check_details === 'object' && check.check_details !== null ? (check.check_details as any).security_level?.toUpperCase() || 'MEDIUM' : 'MEDIUM'}
                          </Badge>
                          {getStatusIcon(check.status)}
                        </div>
                      </div>

                      <div className="text-sm space-y-1">
                        <p><span className="font-medium">Alert Reason:</span> {typeof check.check_details === 'object' && check.check_details !== null ? (check.check_details as any).alert_reason || 'Security verification required' : 'Security verification required'}</p>
                        <p><span className="font-medium">Created:</span> {new Date(check.created_at).toLocaleString()}</p>
                        {check.check_details && (
                          <p><span className="font-medium">Details:</span> {JSON.stringify(check.check_details)}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedCheck(check)}
                        >
                          Review
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleSecurityAction(check.id, 'approve')}
                          disabled={isUpdatingSecurityCheck}
                        >
                          Clear
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleSecurityAction(check.id, 'flag')}
                          disabled={isUpdatingSecurityCheck}
                        >
                          Flag
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {selectedCheck && (
            <Card className="mt-4">
              <CardHeader>
                <CardTitle>Security Review - {typeof selectedCheck.check_details === 'object' && selectedCheck.check_details !== null ? (selectedCheck.check_details as any).visitor_name || 'Unknown Visitor' : 'Unknown Visitor'}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="review_notes">Review Notes</Label>
                  <Textarea
                    id="review_notes"
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Add your review notes..."
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleSecurityAction(selectedCheck.id, 'approve')}
                    disabled={isUpdatingSecurityCheck}
                  >
                    Approve & Clear
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleSecurityAction(selectedCheck.id, 'investigate')}
                    disabled={isUpdatingSecurityCheck}
                  >
                    Investigate
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleSecurityAction(selectedCheck.id, 'flag')}
                    disabled={isUpdatingSecurityCheck}
                  >
                    Flag as Risk
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedCheck(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="monitoring" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Live Camera Feeds
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((camera) => (
                    <div key={camera} className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Camera className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500">Camera {camera}</p>
                        <div className="w-2 h-2 bg-green-500 rounded-full mx-auto mt-1"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Live Visitor Tracking
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {activeVisitors.slice(0, 5).map((visitor) => (
                    <div key={visitor.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <p className="font-medium">{visitor.first_name} {visitor.last_name}</p>
                        <p className="text-sm text-muted-foreground">{visitor.company}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">Reception Lobby</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(visitor.check_in_time).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Check History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {completedChecks.map((check) => (
                  <div key={check.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">{typeof check.check_details === 'object' && check.check_details !== null ? (check.check_details as any).visitor_name || 'Unknown Visitor' : 'Unknown Visitor'}</h4>
                        <p className="text-sm text-muted-foreground">
                          {new Date(check.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(check.status)}
                        <Badge variant="outline">
                          {check.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                    {check.notes && (
                      <p className="text-sm mt-2 p-2 bg-gray-50 rounded">
                        <span className="font-medium">Notes:</span> {check.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};