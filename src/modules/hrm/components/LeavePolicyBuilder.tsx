import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Plus,
  Settings,
  Copy,
  Trash2,
  CheckCircle,
  XCircle,
  Calendar,
  Users,
  Building,
  User,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { useLeavePolicies, LeavePolicyWithRules, LeavePolicyRule } from '../hooks/useLeavePolicies';
import { useAuth } from '@/hooks/useAuth';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { format } from 'date-fns';
import ApprovalChainEditor from './ApprovalChainEditor';
import { ApprovalChainConfig, createDefaultApprovalChain } from '../hooks/useLeaveWorkflow';

const LEAVE_TYPES = [
  { value: 'annual', label: 'Annual Leave' },
  { value: 'sick', label: 'Sick Leave' },
  { value: 'maternity', label: 'Maternity Leave' },
  { value: 'paternity', label: 'Paternity Leave' },
  { value: 'emergency', label: 'Emergency Leave' },
  { value: 'unpaid', label: 'Unpaid Leave' },
  { value: 'vacation', label: 'Vacation' },
];

const ACCRUAL_METHODS = [
  { value: 'annual', label: 'Annual (All at once)' },
  { value: 'monthly', label: 'Monthly Accrual' },
  { value: 'none', label: 'No Accrual (Fixed)' },
];

interface PolicyRuleFormData {
  leave_type: string;
  accrual_method: 'monthly' | 'annual' | 'none';
  accrual_rate: number | null;
  annual_entitlement: number | null;
  carry_over_limit: number;
  max_balance: number | null;
  min_notice_days: number;
  allow_negative_balance: boolean;
  requires_approval: boolean;
  approval_chain_json: ApprovalChainConfig | null;
}

const defaultRuleData: PolicyRuleFormData = {
  leave_type: '',
  accrual_method: 'annual',
  accrual_rate: null,
  annual_entitlement: 21,
  carry_over_limit: 5,
  max_balance: null,
  min_notice_days: 3,
  allow_negative_balance: false,
  requires_approval: true,
  approval_chain_json: null,
};

const LeavePolicyBuilder: React.FC = () => {
  const { user } = useAuth();
  const [workspaceId] = useState<string | undefined>(undefined); // TODO: Get from context
  const {
    policies,
    isLoading,
    createPolicy,
    updatePolicy,
    togglePolicy,
    duplicatePolicy,
    deletePolicy,
    createAssignment,
    isCreating,
    isUpdating,
  } = useLeavePolicies(workspaceId);

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<LeavePolicyWithRules | null>(null);
  const [editingPolicy, setEditingPolicy] = useState<LeavePolicyWithRules | null>(null);

  // Form state for new policy
  const [policyName, setPolicyName] = useState('');
  const [policyDescription, setPolicyDescription] = useState('');
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().split('T')[0]);
  const [effectiveTo, setEffectiveTo] = useState('');
  const [rules, setRules] = useState<PolicyRuleFormData[]>([]);

  // Assignment form state
  const [assignScopeType, setAssignScopeType] = useState<'workspace' | 'department' | 'role' | 'employee'>('workspace');
  const [assignScopeId, setAssignScopeId] = useState('');
  const [assignPriority, setAssignPriority] = useState(100);

  const resetForm = () => {
    setPolicyName('');
    setPolicyDescription('');
    setEffectiveFrom(new Date().toISOString().split('T')[0]);
    setEffectiveTo('');
    setRules([]);
    setEditingPolicy(null);
  };

  const handleCreatePolicy = () => {
    if (!policyName || rules.length === 0) return;

    // Get workspace_id from first policy or use a default
    const wsId = policies[0]?.workspace_id || workspaceId;
    if (!wsId) {
      return;
    }

    createPolicy({
      workspace_id: wsId,
      name: policyName,
      description: policyDescription || undefined,
      effective_from: effectiveFrom,
      effective_to: effectiveTo || undefined,
      rules: rules.map(r => ({
        ...r,
        carry_over_expiry_date: null,
        approval_chain_json: r.requires_approval ? (r.approval_chain_json || createDefaultApprovalChain()) : null,
        rule_json: null,
      })),
    });

    setShowCreateDialog(false);
    resetForm();
  };

  const handleAddRule = () => {
    setRules([...rules, { ...defaultRuleData }]);
  };

  const handleRemoveRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  const handleRuleChange = (index: number, field: keyof PolicyRuleFormData, value: any) => {
    const newRules = [...rules];
    newRules[index] = { ...newRules[index], [field]: value };
    setRules(newRules);
  };

  const handleAssignPolicy = () => {
    if (!selectedPolicy) return;

    createAssignment({
      workspace_id: selectedPolicy.workspace_id,
      policy_id: selectedPolicy.id,
      scope_type: assignScopeType,
      scope_id: assignScopeType === 'workspace' ? null : assignScopeId || null,
      priority: assignPriority,
      is_active: true,
    });

    setShowAssignDialog(false);
    setSelectedPolicy(null);
  };

  const getScopeTypeIcon = (type: string) => {
    switch (type) {
      case 'workspace': return <Building className="h-4 w-4" />;
      case 'department': return <Users className="h-4 w-4" />;
      case 'employee': return <User className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Leave Policy Builder</h2>
          <p className="text-muted-foreground">
            Configure leave policies with rules, entitlements, and approval workflows
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Policy
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Policies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{policies.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              {policies.filter(p => p.is_active).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Inactive</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-muted-foreground">
              {policies.filter(p => !p.is_active).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Rules</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {policies.reduce((acc, p) => acc + (p.leave_policy_rules?.length || 0), 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Policies List */}
      <Card>
        <CardHeader>
          <CardTitle>Leave Policies</CardTitle>
          <CardDescription>
            Manage leave policies and their assignments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {policies.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No leave policies configured yet.</p>
              <p className="text-sm">Create your first policy to get started.</p>
            </div>
          ) : (
            <Accordion type="single" collapsible className="space-y-2">
              {policies.map((policy) => (
                <AccordionItem key={policy.id} value={policy.id} className="border rounded-lg px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center justify-between w-full pr-4">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="font-medium text-left">{policy.name}</div>
                          <div className="text-sm text-muted-foreground text-left">
                            v{policy.version} • {policy.leave_policy_rules?.length || 0} rules
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={policy.is_active ? 'default' : 'secondary'}>
                          {policy.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="outline">
                          {format(new Date(policy.effective_from), 'MMM d, yyyy')}
                        </Badge>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-4">
                    <div className="space-y-4">
                      {/* Policy Description */}
                      {policy.description && (
                        <p className="text-sm text-muted-foreground">{policy.description}</p>
                      )}

                      {/* Rules Table */}
                      <div className="border rounded-lg">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Leave Type</TableHead>
                              <TableHead>Entitlement</TableHead>
                              <TableHead>Accrual</TableHead>
                              <TableHead>Carry Over</TableHead>
                              <TableHead>Notice Days</TableHead>
                              <TableHead>Approval</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {policy.leave_policy_rules?.map((rule) => (
                              <TableRow key={rule.id}>
                                <TableCell className="font-medium">
                                  {LEAVE_TYPES.find(t => t.value === rule.leave_type)?.label || rule.leave_type}
                                </TableCell>
                                <TableCell>{rule.annual_entitlement || '-'} days/year</TableCell>
                                <TableCell>
                                  {ACCRUAL_METHODS.find(m => m.value === rule.accrual_method)?.label}
                                </TableCell>
                                <TableCell>{rule.carry_over_limit} days max</TableCell>
                                <TableCell>{rule.min_notice_days} days</TableCell>
                                <TableCell>
                                  {rule.requires_approval ? (
                                    <CheckCircle className="h-4 w-4 text-success" />
                                  ) : (
                                    <XCircle className="h-4 w-4 text-muted-foreground" />
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      {/* Assignments */}
                      {policy.leave_policy_assignments && policy.leave_policy_assignments.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">Assignments</h4>
                          <div className="flex flex-wrap gap-2">
                            {policy.leave_policy_assignments.map((assignment) => (
                              <Badge key={assignment.id} variant="outline" className="flex items-center gap-1">
                                {getScopeTypeIcon(assignment.scope_type)}
                                {assignment.scope_type}
                                {assignment.is_active ? '' : ' (inactive)'}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2 pt-2 border-t">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedPolicy(policy);
                            setShowAssignDialog(true);
                          }}
                        >
                          <Users className="h-4 w-4 mr-1" />
                          Assign
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => duplicatePolicy(policy.id)}
                        >
                          <Copy className="h-4 w-4 mr-1" />
                          Duplicate
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => togglePolicy({ id: policy.id, is_active: !policy.is_active })}
                        >
                          <Settings className="h-4 w-4 mr-1" />
                          {policy.is_active ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deletePolicy(policy.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>

      {/* Create Policy Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Leave Policy</DialogTitle>
            <DialogDescription>
              Define a new leave policy with rules for different leave types
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Policy Details */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="policy-name">Policy Name *</Label>
                <Input
                  id="policy-name"
                  value={policyName}
                  onChange={(e) => setPolicyName(e.target.value)}
                  placeholder="e.g., Standard Leave Policy"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="effective-from">Effective From *</Label>
                <Input
                  id="effective-from"
                  type="date"
                  value={effectiveFrom}
                  onChange={(e) => setEffectiveFrom(e.target.value)}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="policy-description">Description</Label>
                <Textarea
                  id="policy-description"
                  value={policyDescription}
                  onChange={(e) => setPolicyDescription(e.target.value)}
                  placeholder="Describe this policy..."
                />
              </div>
            </div>

            {/* Rules */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label>Leave Type Rules</Label>
                <Button type="button" variant="outline" size="sm" onClick={handleAddRule}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Rule
                </Button>
              </div>

              {rules.length === 0 && (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-muted-foreground">No rules added yet.</p>
                  <p className="text-sm text-muted-foreground">Add at least one leave type rule.</p>
                </div>
              )}

              {rules.map((rule, index) => (
                <Card key={index}>
                  <CardContent className="pt-4">
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label>Leave Type</Label>
                        <Select
                          value={rule.leave_type}
                          onValueChange={(v) => handleRuleChange(index, 'leave_type', v)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            {LEAVE_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Annual Entitlement (days)</Label>
                        <Input
                          type="number"
                          value={rule.annual_entitlement || ''}
                          onChange={(e) => handleRuleChange(index, 'annual_entitlement', parseInt(e.target.value) || null)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Accrual Method</Label>
                        <Select
                          value={rule.accrual_method}
                          onValueChange={(v) => handleRuleChange(index, 'accrual_method', v)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ACCRUAL_METHODS.map((method) => (
                              <SelectItem key={method.value} value={method.value}>
                                {method.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Carry Over Limit (days)</Label>
                        <Input
                          type="number"
                          value={rule.carry_over_limit}
                          onChange={(e) => handleRuleChange(index, 'carry_over_limit', parseInt(e.target.value) || 0)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Min Notice Days</Label>
                        <Input
                          type="number"
                          value={rule.min_notice_days}
                          onChange={(e) => handleRuleChange(index, 'min_notice_days', parseInt(e.target.value) || 0)}
                        />
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <Label>Requires Approval</Label>
                          <Switch
                            checked={rule.requires_approval}
                            onCheckedChange={(v) => handleRuleChange(index, 'requires_approval', v)}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label>Allow Negative</Label>
                          <Switch
                            checked={rule.allow_negative_balance}
                            onCheckedChange={(v) => handleRuleChange(index, 'allow_negative_balance', v)}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Approval Chain Editor */}
                    {rule.requires_approval && (
                      <div className="col-span-full border-t pt-4 mt-2">
                        <ApprovalChainEditor
                          value={rule.approval_chain_json}
                          onChange={(config) => handleRuleChange(index, 'approval_chain_json', config)}
                        />
                      </div>
                    )}

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="mt-2 text-destructive"
                      onClick={() => handleRemoveRule(index)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Remove Rule
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreateDialog(false); resetForm(); }}>
              Cancel
            </Button>
            <Button
              onClick={handleCreatePolicy}
              disabled={!policyName || rules.length === 0 || isCreating}
            >
              {isCreating && <LoadingSpinner className="h-4 w-4 mr-2" />}
              Create Policy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Policy Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Policy</DialogTitle>
            <DialogDescription>
              Assign "{selectedPolicy?.name}" to a scope
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Scope Type</Label>
              <Select
                value={assignScopeType}
                onValueChange={(v) => setAssignScopeType(v as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="workspace">Entire Workspace</SelectItem>
                  <SelectItem value="department">Department</SelectItem>
                  <SelectItem value="role">Role</SelectItem>
                  <SelectItem value="employee">Specific Employee</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {assignScopeType !== 'workspace' && (
              <div className="space-y-2">
                <Label>Scope ID</Label>
                <Input
                  value={assignScopeId}
                  onChange={(e) => setAssignScopeId(e.target.value)}
                  placeholder={`Enter ${assignScopeType} ID`}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>Priority (lower = higher priority)</Label>
              <Input
                type="number"
                value={assignPriority}
                onChange={(e) => setAssignPriority(parseInt(e.target.value) || 100)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAssignDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignPolicy}>
              Assign Policy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LeavePolicyBuilder;
