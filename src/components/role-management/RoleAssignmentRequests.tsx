import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RoleAssignmentRequest } from '@/hooks/useRoleManagement';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Plus, 
  User,
  Calendar
} from 'lucide-react';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface RoleAssignmentRequestsProps {
  requests: RoleAssignmentRequest[];
  onApprove: (requestId: string, approvalNotes?: string) => Promise<any>;
  onReject: (requestId: string, rejectionReason?: string) => Promise<any>;
  onCreateRequest: (targetUserId: string, requestedRole: string, justification?: string) => Promise<any>;
  loading: boolean;
}

const RoleAssignmentRequests: React.FC<RoleAssignmentRequestsProps> = ({
  requests,
  onApprove,
  onReject,
  onCreateRequest,
  loading
}) => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isApprovalDialogOpen, setIsApprovalDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<RoleAssignmentRequest | null>(null);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [createFormData, setCreateFormData] = useState({
    targetUserId: '',
    requestedRole: 'member',
    justification: ''
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'expired':
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'default';
      case 'approved':
        return 'default';
      case 'rejected':
        return 'destructive';
      case 'expired':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const handleCreateRequest = async () => {
    try {
      await onCreateRequest(
        createFormData.targetUserId,
        createFormData.requestedRole,
        createFormData.justification
      );
      setIsCreateDialogOpen(false);
      setCreateFormData({
        targetUserId: '',
        requestedRole: 'member',
        justification: ''
      });
    } catch (error) {
      console.error('Error creating request:', error);
    }
  };

  const handleApproveRequest = async (requestId: string) => {
    try {
      await onApprove(requestId, approvalNotes);
      setIsApprovalDialogOpen(false);
      setSelectedRequest(null);
      setApprovalNotes('');
    } catch (error) {
      console.error('Error approving request:', error);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    const reason = prompt('Reason for rejection:');
    if (reason) {
      try {
        await onReject(requestId, reason);
      } catch (error) {
        console.error('Error rejecting request:', error);
      }
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const processedRequests = requests.filter(r => r.status !== 'pending');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Role Assignment Requests</h2>
          <p className="text-muted-foreground">
            Manage role assignment requests with approval workflows
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Request
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Role Assignment Request</DialogTitle>
              <DialogDescription>
                Request a role change for a user
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="targetUserId">Target User ID</Label>
                <Input
                  id="targetUserId"
                  value={createFormData.targetUserId}
                  onChange={(e) => setCreateFormData({ 
                    ...createFormData, 
                    targetUserId: e.target.value 
                  })}
                  placeholder="Enter user ID"
                />
              </div>

              <div>
                <Label htmlFor="requestedRole">Requested Role</Label>
                <Select 
                  value={createFormData.requestedRole} 
                  onValueChange={(value) => setCreateFormData({ 
                    ...createFormData, 
                    requestedRole: value 
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="super_admin">SUPER ADMIN</SelectItem>
                    <SelectItem value="admin">ADMIN</SelectItem>
                    <SelectItem value="manager">MANAGER</SelectItem>
                    <SelectItem value="member">MEMBER</SelectItem>
                    <SelectItem value="trial">TRIAL</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="justification">Justification</Label>
                <Textarea
                  id="justification"
                  value={createFormData.justification}
                  onChange={(e) => setCreateFormData({ 
                    ...createFormData, 
                    justification: e.target.value 
                  })}
                  placeholder="Provide justification for this role change..."
                />
              </div>

              <Button onClick={handleCreateRequest} className="w-full">
                Submit Request
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-500" />
              Pending Requests ({pendingRequests.length})
            </CardTitle>
            <CardDescription>
              Requests awaiting approval or rejection
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingRequests.map(request => (
                <Card key={request.id} className="border-l-4 border-l-yellow-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          <span className="font-medium">User: {request.target_user_id}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge variant="outline">
                            {request.user_current_role?.replace('_', ' ').toUpperCase()} → {request.requested_role.replace('_', ' ').toUpperCase()}
                          </Badge>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            {new Date(request.requested_at).toLocaleDateString()}
                          </div>
                        </div>
                        {request.justification && (
                          <p className="text-sm text-muted-foreground">
                            {request.justification}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => {
                            setSelectedRequest(request);
                            setIsApprovalDialogOpen(true);
                          }}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRejectRequest(request.id)}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Processed Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Requests</CardTitle>
          <CardDescription>
            Previously processed role assignment requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {processedRequests.slice(0, 10).map(request => (
              <div 
                key={request.id} 
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {getStatusIcon(request.status)}
                  <div>
                    <div className="font-medium">
                      User: {request.target_user_id}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {request.user_current_role?.replace('_', ' ').toUpperCase()} → {request.requested_role.replace('_', ' ').toUpperCase()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={getStatusColor(request.status) as any}>
                    {request.status.toUpperCase()}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {new Date(request.processed_at || request.requested_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Approval Dialog */}
      <Dialog open={isApprovalDialogOpen} onOpenChange={setIsApprovalDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Role Assignment</DialogTitle>
            <DialogDescription>
              Add approval notes for this role assignment request
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <div className="space-y-2">
                  <div><strong>User:</strong> {selectedRequest.target_user_id}</div>
                  <div><strong>Role Change:</strong> {selectedRequest.user_current_role?.replace('_', ' ').toUpperCase()} → {selectedRequest.requested_role.replace('_', ' ').toUpperCase()}</div>
                  {selectedRequest.justification && (
                    <div><strong>Justification:</strong> {selectedRequest.justification}</div>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="approval-notes">Approval Notes (Optional)</Label>
                <Textarea
                  id="approval-notes"
                  value={approvalNotes}
                  onChange={(e) => setApprovalNotes(e.target.value)}
                  placeholder="Add any notes about this approval..."
                />
              </div>

              <Button 
                onClick={() => handleApproveRequest(selectedRequest.id)} 
                className="w-full"
              >
                Confirm Approval
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RoleAssignmentRequests;