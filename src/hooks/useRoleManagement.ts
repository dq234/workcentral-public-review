import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export interface RoleTemplate {
  id: string;
  name: string;
  description: string;
  base_role: string;
  permissions: string[];
  restrictions: Record<string, any>;
  auto_assignment_rules: Record<string, any>;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface RoleAssignmentRequest {
  id: string;
  target_user_id: string;
  requested_role: string;
  user_current_role: string;
  requested_by: string;
  approved_by?: string;
  justification?: string;
  approval_notes?: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  expires_at?: string;
  requested_at: string;
  processed_at?: string;
  metadata: Record<string, any>;
}

export interface RoleAssignmentHistory {
  id: string;
  user_id: string;
  from_role?: string;
  to_role: string;
  assigned_by?: string;
  assignment_type: 'manual' | 'automatic' | 'bulk' | 'template';
  reason?: string;
  assignment_duration?: string;
  effective_from: string;
  effective_until?: string;
  assignment_data: Record<string, any>;
  created_at: string;
}

export interface BulkRoleOperation {
  id: string;
  operation_type: 'assign' | 'revoke' | 'update';
  target_role?: string;
  target_users: string[];
  operation_criteria: Record<string, any>;
  initiated_by: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  progress_data: Record<string, any>;
  results: Record<string, any>;
  error_log?: string;
  started_at: string;
  completed_at?: string;
}

export interface RoleAnalytics {
  total_users: number;
  role_distribution: Record<string, number>;
  recent_assignments: number;
  pending_requests: number;
  assignment_trends: Array<{
    date: string;
    assignments: number;
  }>;
}

export interface RoleHierarchy {
  id: string;
  parent_role: string;
  child_role: string;
  hierarchy_level: number;
  inherits_permissions: boolean;
  created_at: string;
}

const EMPTY_ANALYTICS: RoleAnalytics = {
  total_users: 0,
  role_distribution: {},
  recent_assignments: 0,
  pending_requests: 0,
  assignment_trends: []
};

export const useRoleManagement = () => {
  const [templates, setTemplates] = useState<RoleTemplate[]>([]);
  const [requests, setRequests] = useState<RoleAssignmentRequest[]>([]);
  const [history, setHistory] = useState<RoleAssignmentHistory[]>([]);
  const [bulkOperations, setBulkOperations] = useState<BulkRoleOperation[]>([]);
  const [analytics, setAnalytics] = useState<RoleAnalytics | null>(null);
  const [hierarchy, setHierarchy] = useState<RoleHierarchy[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      // No role management tables yet — ready to wire
      setTemplates([]);
    } catch (error) {
      console.error('Error fetching role templates:', error);
      toast.error('Failed to fetch role templates');
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setRequests([]);
    } catch (error) {
      console.error('Error fetching role requests:', error);
      toast.error('Failed to fetch role requests');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setHistory([]);
    } catch (error) {
      console.error('Error fetching role history:', error);
      toast.error('Failed to fetch role history');
    } finally {
      setLoading(false);
    }
  };

  const fetchBulkOperations = async () => {
    try {
      setLoading(true);
      setBulkOperations([]);
    } catch (error) {
      console.error('Error fetching bulk operations:', error);
      toast.error('Failed to fetch bulk operations');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setAnalytics(EMPTY_ANALYTICS);
    } catch (error) {
      console.error('Error fetching role analytics:', error);
      toast.error('Failed to fetch role analytics');
    } finally {
      setLoading(false);
    }
  };

  const fetchHierarchy = async () => {
    try {
      setLoading(true);
      setHierarchy([]);
    } catch (error) {
      console.error('Error fetching role hierarchy:', error);
      toast.error('Failed to fetch role hierarchy');
    } finally {
      setLoading(false);
    }
  };

  const createTemplate = async (template: Omit<RoleTemplate, 'id' | 'created_at' | 'updated_at' | 'created_by'>) => {
    try {
      const newTemplate: RoleTemplate = {
        ...template,
        id: crypto.randomUUID(),
        created_by: 'current_user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      setTemplates(prev => [newTemplate, ...prev]);
      toast.success('Role template created successfully');
      return newTemplate;
    } catch (error) {
      console.error('Error creating role template:', error);
      toast.error('Failed to create role template');
      throw error;
    }
  };

  const updateTemplate = async (id: string, updates: Partial<RoleTemplate>) => {
    try {
      setTemplates(prev => prev.map(template => 
        template.id === id 
          ? { ...template, ...updates, updated_at: new Date().toISOString() }
          : template
      ));
      
      toast.success('Role template updated successfully');
      return updates;
    } catch (error) {
      console.error('Error updating role template:', error);
      toast.error('Failed to update role template');
      throw error;
    }
  };

  const requestRoleAssignment = async (
    targetUserId: string,
    requestedRole: string,
    justification?: string,
    expiresInHours = 72
  ) => {
    try {
      const newRequest: RoleAssignmentRequest = {
        id: crypto.randomUUID(),
        target_user_id: targetUserId,
        requested_role: requestedRole,
        user_current_role: 'member',
        requested_by: 'current_user',
        justification,
        status: 'pending',
        requested_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + expiresInHours * 60 * 60 * 1000).toISOString(),
        metadata: {}
      };
      
      setRequests(prev => [newRequest, ...prev]);
      toast.success('Role assignment request created successfully');
      return newRequest.id;
    } catch (error) {
      console.error('Error creating role assignment request:', error);
      toast.error('Failed to create role assignment request');
      throw error;
    }
  };

  const approveRoleAssignmentRequest = async (requestId: string, approvalNotes?: string) => {
    try {
      setRequests(prev => prev.map(request => 
        request.id === requestId 
          ? { 
              ...request, 
              status: 'approved' as const,
              approved_by: 'current_user',
              approval_notes: approvalNotes,
              processed_at: new Date().toISOString()
            }
          : request
      ));
      
      toast.success('Role assignment request approved successfully');
      await fetchHistory();
      return true;
    } catch (error) {
      console.error('Error approving role assignment request:', error);
      toast.error('Failed to approve role assignment request');
      throw error;
    }
  };

  const rejectRoleAssignmentRequest = async (requestId: string, rejectionReason?: string) => {
    try {
      setRequests(prev => prev.map(request => 
        request.id === requestId 
          ? { 
              ...request, 
              status: 'rejected' as const,
              approval_notes: rejectionReason,
              processed_at: new Date().toISOString()
            }
          : request
      ));
      
      toast.success('Role assignment request rejected');
      return true;
    } catch (error) {
      console.error('Error rejecting role assignment request:', error);
      toast.error('Failed to reject role assignment request');
      throw error;
    }
  };

  const initiateBulkRoleOperation = async (
    operationType: 'assign' | 'revoke' | 'update',
    targetRole: string,
    targetUsers: string[],
    criteria: Record<string, any> = {}
  ) => {
    try {
      const newOperation: BulkRoleOperation = {
        id: crypto.randomUUID(),
        operation_type: operationType,
        target_role: targetRole,
        target_users: targetUsers,
        operation_criteria: criteria,
        initiated_by: 'current_user',
        status: 'pending',
        progress_data: {},
        results: {},
        started_at: new Date().toISOString()
      };
      
      setBulkOperations(prev => [newOperation, ...prev]);
      toast.success('Bulk role operation initiated successfully');
      return newOperation.id;
    } catch (error) {
      console.error('Error initiating bulk role operation:', error);
      toast.error('Failed to initiate bulk role operation');
      throw error;
    }
  };

  useEffect(() => {
    fetchTemplates();
    fetchRequests();
    fetchHistory();
    fetchBulkOperations();
    fetchAnalytics();
    fetchHierarchy();
  }, []);

  return {
    templates,
    requests,
    history,
    bulkOperations,
    analytics,
    hierarchy,
    loading,
    fetchTemplates,
    fetchRequests,
    fetchHistory,
    fetchBulkOperations,
    fetchAnalytics,
    fetchHierarchy,
    createTemplate,
    updateTemplate,
    requestRoleAssignment,
    approveRoleAssignmentRequest,
    rejectRoleAssignmentRequest,
    initiateBulkRoleOperation
  };
};
