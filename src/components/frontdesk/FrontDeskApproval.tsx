// @ts-nocheck
/**
 * Front Desk Approval Component
 * Uses atomic approval operations to fix the approval → status mapping issue
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, XCircle, Clock, User, Building, Phone, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface PendingVisitor {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string;
  purpose_of_visit: string;
  host_name: string;
  created_at: string;
  visitor_type: string;
  waiting_duration_minutes: number;
}

export function FrontDeskApproval() {
  const [pendingVisitors, setPendingVisitors] = useState<PendingVisitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [approvalNotes, setApprovalNotes] = useState<Record<string, string>>({});
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});
  const { toast } = useToast();

  // Load pending visitors
  const loadPendingVisitors = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('get_pending_visitors', {
        p_limit: 50
      });

      if (error) {
        console.error('Error loading pending visitors:', error);
        toast({
          title: "Loading Error",
          description: "Failed to load pending visitors",
          variant: "destructive",
        });
        return;
      }

      setPendingVisitors(data || []);
    } catch (error) {
      console.error('Exception loading pending visitors:', error);
    } finally {
      setLoading(false);
    }
  };

  // Approve visitor with atomic operation
  const handleApproval = async (visitorId: string) => {
    if (processingId) return;
    
    setProcessingId(visitorId);
    
    try {
      console.log('🟢 Approving visitor with atomic operation:', visitorId);
      
      const { data, error } = await supabase.rpc('approve_and_checkin_visitor_atomic', {
        p_visitor_id: visitorId,
        p_approval_notes: approvalNotes[visitorId] || null
      });

      if (error) {
        console.error('Atomic approval failed:', error);
        throw new Error(error.message);
      }

      const result = data?.[0];
      if (!result?.success) {
        throw new Error(result?.message || 'Approval operation failed');
      }

      console.log('✅ Atomic approval successful:', result);

      toast({
        title: "Visitor Approved",
        description: `${result.visitor_name} has been approved and checked in. Badge ${result.badge_number} issued.`,
      });

      // Remove from pending list
      setPendingVisitors(prev => prev.filter(v => v.id !== visitorId));
      
      // Clear notes
      setApprovalNotes(prev => {
        const updated = { ...prev };
        delete updated[visitorId];
        return updated;
      });

    } catch (error) {
      console.error('Approval process failed:', error);
      toast({
        title: "Approval Failed",
        description: error instanceof Error ? error.message : "Failed to approve visitor",
        variant: "destructive",
      });
    } finally {
      setProcessingId(null);
    }
  };

  // Reject visitor with atomic operation  
  const handleRejection = async (visitorId: string) => {
    if (processingId) return;
    
    setProcessingId(visitorId);
    
    try {
      console.log('🔴 Rejecting visitor with atomic operation:', visitorId);
      
      const { data, error } = await supabase.rpc('reject_visitor_atomic', {
        p_visitor_id: visitorId,
        p_rejection_reason: rejectionReasons[visitorId] || 'Rejected by front desk'
      });

      if (error) {
        console.error('Atomic rejection failed:', error);
        throw new Error(error.message);
      }

      const result = data?.[0];
      if (!result?.success) {
        throw new Error(result?.message || 'Rejection operation failed');
      }

      console.log('✅ Atomic rejection successful:', result);

      toast({
        title: "Visitor Rejected",
        description: "Visitor has been rejected successfully.",
        variant: "default",
      });

      // Remove from pending list
      setPendingVisitors(prev => prev.filter(v => v.id !== visitorId));
      
      // Clear notes
      setRejectionReasons(prev => {
        const updated = { ...prev };
        delete updated[visitorId];
        return updated;
      });

    } catch (error) {
      console.error('Rejection process failed:', error);
      toast({
        title: "Rejection Failed", 
        description: error instanceof Error ? error.message : "Failed to reject visitor",
        variant: "destructive",
      });
    } finally {
      setProcessingId(null);
    }
  };

  // Auto-refresh pending visitors
  useEffect(() => {
    loadPendingVisitors();
    
    // Refresh every 30 seconds
    const interval = setInterval(loadPendingVisitors, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const getWaitingBadgeColor = (minutes: number) => {
    if (minutes < 5) return 'bg-green-100 text-green-800';
    if (minutes < 15) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Front Desk Approval</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading pending visitors...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Pending Visitor Approvals ({pendingVisitors.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {pendingVisitors.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No visitors pending approval
          </div>
        ) : (
          <div className="space-y-4">
            {pendingVisitors.map((visitor) => (
              <div key={visitor.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <span className="font-semibold">
                        {visitor.first_name} {visitor.last_name}
                      </span>
                      <Badge className={getWaitingBadgeColor(visitor.waiting_duration_minutes)}>
                        Waiting {visitor.waiting_duration_minutes}m
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                      {visitor.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3" />
                          {visitor.email}
                        </div>
                      )}
                      {visitor.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3" />
                          {visitor.phone}
                        </div>
                      )}
                      {visitor.company && (
                        <div className="flex items-center gap-2">
                          <Building className="h-3 w-3" />
                          {visitor.company}
                        </div>
                      )}
                      <div>
                        <strong>Purpose:</strong> {visitor.purpose_of_visit}
                      </div>
                      {visitor.host_name && (
                        <div>
                          <strong>Host:</strong> {visitor.host_name}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium">Approval Notes (Optional)</label>
                    <Input
                      placeholder="Add notes about this approval..."
                      value={approvalNotes[visitor.id] || ''}
                      onChange={(e) => setApprovalNotes(prev => ({
                        ...prev,
                        [visitor.id]: e.target.value
                      }))}
                      disabled={processingId === visitor.id}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Rejection Reason (If Rejecting)</label>
                    <Textarea
                      placeholder="Reason for rejection..."
                      value={rejectionReasons[visitor.id] || ''}
                      onChange={(e) => setRejectionReasons(prev => ({
                        ...prev,
                        [visitor.id]: e.target.value
                      }))}
                      disabled={processingId === visitor.id}
                      rows={2}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleApproval(visitor.id)}
                      disabled={processingId !== null}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      {processingId === visitor.id ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Approving...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve & Check In
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={() => handleRejection(visitor.id)}
                      disabled={processingId !== null}
                      variant="destructive"
                      className="flex-1"
                    >
                      {processingId === visitor.id ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Rejecting...
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}