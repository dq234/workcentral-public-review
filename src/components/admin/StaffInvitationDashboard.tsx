import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStaffInvitations } from "@/hooks/staff/useStaffInvitations";
import { format } from "date-fns";
import { Clock, CheckCircle, XCircle, RefreshCw, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export const StaffInvitationDashboard: React.FC = () => {
  const { 
    invitations, 
    pendingInvitations, 
    expiredInvitations, 
    acceptedInvitations,
    isLoading,
    resendInvitation,
    cancelInvitation
  } = useStaffInvitations();

  const handleResend = async (invitationId: string) => {
    try {
      await resendInvitation.mutateAsync(invitationId);
    } catch (error) {
      toast.error('Failed to resend invitation');
    }
  };

  const handleCancel = async (invitationId: string) => {
    try {
      await cancelInvitation.mutateAsync(invitationId);
    } catch (error) {
      toast.error('Failed to cancel invitation');
    }
  };

  const getStatusBadge = (status: string, expiresAt: string) => {
    const isExpired = new Date(expiresAt) < new Date();
    
    if (isExpired && status === 'pending') {
      return <Badge variant="destructive" className="flex items-center gap-1">
        <AlertTriangle className="w-3 h-3" />
        Expired
      </Badge>;
    }
    
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          Pending
        </Badge>;
      case 'accepted':
        return <Badge variant="default" className="flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          Accepted
        </Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="flex items-center gap-1">
          <XCircle className="w-3 h-3" />
          Cancelled
        </Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center p-8">Loading invitations...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Invitations</p>
                <p className="text-2xl font-bold">{invitations.length}</p>
              </div>
              <Clock className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-amber-600">{pendingInvitations.length}</p>
              </div>
              <Clock className="w-8 h-8 text-amber-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold text-red-600">{expiredInvitations.length}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Accepted</p>
                <p className="text-2xl font-bold text-green-600">{acceptedInvitations.length}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invitations List */}
      <Card>
        <CardHeader>
          <CardTitle>Staff Invitations</CardTitle>
        </CardHeader>
        <CardContent>
          {invitations.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No invitations sent yet</p>
          ) : (
            <div className="space-y-4">
              {invitations.map((invitation) => {
                const isExpired = new Date(invitation.expires_at) < new Date();
                
                return (
                  <div key={invitation.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-medium">
                          {invitation.first_name} {invitation.last_name}
                        </h4>
                        {getStatusBadge(invitation.status, invitation.expires_at)}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-muted-foreground">
                        <span>Email: {invitation.email}</span>
                        <span>Position: {invitation.position}</span>
                        <span>Department: {invitation.department}</span>
                        <span>Expires: {format(new Date(invitation.expires_at), 'MMM dd, yyyy')}</span>
                      </div>
                      {invitation.internal_team_role && (
                        <div className="mt-1 text-sm text-muted-foreground">
                          Team: {invitation.internal_team_role.replace('_', ' ').toUpperCase()}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      {invitation.status === 'pending' && !isExpired && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleResend(invitation.id)}
                          disabled={resendInvitation.isPending}
                          className="flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Resend
                        </Button>
                      )}
                      
                      {(invitation.status === 'pending' || isExpired) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCancel(invitation.id)}
                          disabled={cancelInvitation.isPending}
                          className="flex items-center gap-1"
                        >
                          <XCircle className="w-3 h-3" />
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};