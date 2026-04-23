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
import { Progress } from '@/components/ui/progress';
import { BulkRoleOperation } from '@/hooks/useRoleManagement';
import { 
  Users, 
  Play, 
  Pause, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Plus,
  Calendar,
  Clock
} from 'lucide-react';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface BulkRoleOperationsProps {
  operations: BulkRoleOperation[];
  onInitiate: (
    operationType: 'assign' | 'revoke' | 'update',
    targetRole: string,
    targetUsers: string[],
    criteria?: Record<string, any>
  ) => Promise<any>;
  loading: boolean;
}

const BulkRoleOperations: React.FC<BulkRoleOperationsProps> = ({
  operations,
  onInitiate,
  loading
}) => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    operationType: 'assign' as 'assign' | 'revoke' | 'update',
    targetRole: 'member',
    targetUsers: '',
    criteria: ''
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'in_progress':
        return <Play className="w-4 h-4 text-blue-500" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'default';
      case 'in_progress':
        return 'default';
      case 'completed':
        return 'default';
      case 'failed':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getOperationTypeColor = (type: string) => {
    switch (type) {
      case 'assign':
        return 'default';
      case 'revoke':
        return 'destructive';
      case 'update':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const handleCreateOperation = async () => {
    try {
      const targetUsers = formData.targetUsers
        .split('\n')
        .map(id => id.trim())
        .filter(id => id.length > 0);

      const criteria = formData.criteria ? JSON.parse(formData.criteria) : {};

      await onInitiate(
        formData.operationType,
        formData.targetRole,
        targetUsers,
        criteria
      );

      setIsCreateDialogOpen(false);
      setFormData({
        operationType: 'assign',
        targetRole: 'member',
        targetUsers: '',
        criteria: ''
      });
    } catch (error) {
      console.error('Error creating bulk operation:', error);
    }
  };

  const getProgressPercentage = (operation: BulkRoleOperation) => {
    if (operation.status === 'completed') return 100;
    if (operation.status === 'failed') return 0;
    
    const progress = operation.progress_data as any;
    if (progress?.processed && progress?.total) {
      return (progress.processed / progress.total) * 100;
    }
    
    return operation.status === 'in_progress' ? 50 : 0;
  };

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
          <h2 className="text-2xl font-bold">Bulk Role Operations</h2>
          <p className="text-muted-foreground">
            Manage multiple role assignments and updates in bulk
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Bulk Operation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create Bulk Role Operation</DialogTitle>
              <DialogDescription>
                Set up a bulk operation to manage multiple user roles
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="operationType">Operation Type</Label>
                <Select 
                  value={formData.operationType} 
                  onValueChange={(value: 'assign' | 'revoke' | 'update') => 
                    setFormData({ ...formData, operationType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="assign">Assign Role</SelectItem>
                    <SelectItem value="revoke">Revoke Role</SelectItem>
                    <SelectItem value="update">Update Role</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="targetRole">Target Role</Label>
                <Select 
                  value={formData.targetRole} 
                  onValueChange={(value) => setFormData({ ...formData, targetRole: value })}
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
                <Label htmlFor="targetUsers">Target Users (One per line)</Label>
                <Textarea
                  id="targetUsers"
                  value={formData.targetUsers}
                  onChange={(e) => setFormData({ ...formData, targetUsers: e.target.value })}
                  placeholder="user-id-1&#10;user-id-2&#10;user-id-3"
                  rows={5}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Enter user IDs, one per line
                </p>
              </div>

              <div>
                <Label htmlFor="criteria">Additional Criteria (JSON)</Label>
                <Textarea
                  id="criteria"
                  value={formData.criteria}
                  onChange={(e) => setFormData({ ...formData, criteria: e.target.value })}
                  placeholder='{"reason": "Quarterly role review"}'
                  rows={3}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Optional JSON object with additional operation criteria
                </p>
              </div>

              <Button onClick={handleCreateOperation} className="w-full">
                Create Bulk Operation
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Active Operations */}
      <div className="grid gap-6">
        {operations.map(operation => (
          <Card key={operation.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  {operation.operation_type.toUpperCase()} → {operation.target_role?.replace('_', ' ').toUpperCase()}
                </CardTitle>
                <div className="flex items-center gap-2">
                  {getStatusIcon(operation.status)}
                  <Badge variant={getStatusColor(operation.status) as any}>
                    {operation.status.toUpperCase()}
                  </Badge>
                  <Badge variant={getOperationTypeColor(operation.operation_type) as any}>
                    {operation.operation_type.toUpperCase()}
                  </Badge>
                </div>
              </div>
              <CardDescription>
                {operation.target_users.length} users • Started {new Date(operation.started_at).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Progress</span>
                    <span>{Math.round(getProgressPercentage(operation))}%</span>
                  </div>
                  <Progress value={getProgressPercentage(operation)} className="h-2" />
                </div>

                {/* Operation Details */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Target Users:</span>
                    <div className="text-muted-foreground">
                      {operation.target_users.length} users
                    </div>
                  </div>
                  <div>
                    <span className="font-medium">Started:</span>
                    <div className="text-muted-foreground">
                      {new Date(operation.started_at).toLocaleString()}
                    </div>
                  </div>
                  {operation.completed_at && (
                    <div>
                      <span className="font-medium">Completed:</span>
                      <div className="text-muted-foreground">
                        {new Date(operation.completed_at).toLocaleString()}
                      </div>
                    </div>
                  )}
                  {operation.error_log && (
                    <div className="col-span-2">
                      <span className="font-medium text-red-600">Error:</span>
                      <div className="text-red-600 text-xs mt-1">
                        {operation.error_log}
                      </div>
                    </div>
                  )}
                </div>

                {/* Results Summary */}
                {operation.results && Object.keys(operation.results).length > 0 && (
                  <div className="p-3 bg-muted rounded-lg">
                    <span className="font-medium">Results:</span>
                    <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                      {Object.entries(operation.results as any).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="capitalize">{key.replace('_', ' ')}:</span>
                          <span className="font-medium">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Target Users Preview */}
                <div>
                  <span className="font-medium text-sm">Target Users:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {operation.target_users.slice(0, 5).map(userId => (
                      <Badge key={userId} variant="outline" className="text-xs">
                        {userId.substring(0, 8)}...
                      </Badge>
                    ))}
                    {operation.target_users.length > 5 && (
                      <Badge variant="outline" className="text-xs">
                        +{operation.target_users.length - 5} more
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {operations.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Bulk Operations</h3>
              <p className="text-muted-foreground mb-4">
                No bulk role operations have been created yet.
              </p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                Create First Operation
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default BulkRoleOperations;