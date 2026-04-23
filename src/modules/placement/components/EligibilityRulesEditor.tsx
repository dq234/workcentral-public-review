/**
 * Phase 2: Eligibility Rules Editor Component
 * Admin UI for managing eligibility rules for jobs/internships
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Shield, Plus, Pencil, Trash2, AlertTriangle, CheckCircle } from 'lucide-react';
import { useEligibilityRules } from '../hooks/usePlacementData';
import type { EligibilityRule, EligibilityRuleType } from '../types/placement';

const ruleTypeLabels: Record<EligibilityRuleType, string> = {
  course_completed: 'Course Completed',
  assessment_score_min: 'Minimum Assessment Score',
  cohort_member: 'Cohort Membership',
  min_readiness_score: 'Minimum Readiness Score',
  course_enrolled: 'Course Enrolled',
  certification_required: 'Certification Required'
};

const ruleTypeDescriptions: Record<EligibilityRuleType, string> = {
  course_completed: 'Learner must have completed a specific course',
  assessment_score_min: 'Learner must achieve a minimum assessment score',
  cohort_member: 'Learner must be a member of a specific cohort',
  min_readiness_score: 'Learner must have a minimum job readiness score',
  course_enrolled: 'Learner must be enrolled in a specific course',
  certification_required: 'Learner must have a specific certification'
};

interface RuleFormData {
  target_type: 'job' | 'internship' | 'cohort';
  target_id: string;
  rule_type: EligibilityRuleType;
  rule_value: Record<string, any>;
  priority: number;
  is_mandatory: boolean;
  error_message: string;
}

const defaultFormData: RuleFormData = {
  target_type: 'job',
  target_id: '',
  rule_type: 'course_completed',
  rule_value: {},
  priority: 0,
  is_mandatory: true,
  error_message: ''
};

interface Props {
  tenantId?: string;
  targetType?: 'job' | 'internship' | 'cohort';
  targetId?: string;
}

export default function EligibilityRulesEditor({ tenantId, targetType, targetId }: Props) {
  const { rules, loading, createRule, updateRule, deleteRule } = useEligibilityRules(targetType, targetId);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<EligibilityRule | null>(null);
  const [formData, setFormData] = useState<RuleFormData>(defaultFormData);

  const handleOpenDialog = (rule?: EligibilityRule) => {
    if (rule) {
      setEditingRule(rule);
      setFormData({
        target_type: rule.target_type as 'job' | 'internship' | 'cohort',
        target_id: rule.target_id,
        rule_type: rule.rule_type,
        rule_value: rule.rule_value,
        priority: rule.priority,
        is_mandatory: rule.is_mandatory,
        error_message: rule.error_message || ''
      });
    } else {
      setEditingRule(null);
      setFormData({
        ...defaultFormData,
        target_type: targetType || 'job',
        target_id: targetId || ''
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    const ruleData = {
      ...formData,
      tenant_id: tenantId || 'default',
      error_message: formData.error_message || undefined
    };

    if (editingRule) {
      await updateRule(editingRule.id, ruleData);
    } else {
      await createRule(ruleData);
    }

    setIsDialogOpen(false);
    setFormData(defaultFormData);
    setEditingRule(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this eligibility rule?')) {
      await deleteRule(id);
    }
  };

  const handleRuleValueChange = (key: string, value: any) => {
    setFormData({
      ...formData,
      rule_value: { ...formData.rule_value, [key]: value }
    });
  };

  const renderRuleValueInputs = () => {
    switch (formData.rule_type) {
      case 'course_completed':
      case 'course_enrolled':
        return (
          <div className="space-y-2">
            <Label>Course ID</Label>
            <Input
              value={formData.rule_value.course_id || ''}
              onChange={(e) => handleRuleValueChange('course_id', e.target.value)}
              placeholder="Enter course UUID"
            />
          </div>
        );
      case 'assessment_score_min':
      case 'min_readiness_score':
        return (
          <div className="space-y-2">
            <Label>Minimum Score</Label>
            <Input
              type="number"
              min={0}
              max={100}
              value={formData.rule_value.min_score || ''}
              onChange={(e) => handleRuleValueChange('min_score', parseInt(e.target.value) || 0)}
              placeholder="e.g., 70"
            />
          </div>
        );
      case 'cohort_member':
        return (
          <div className="space-y-2">
            <Label>Cohort ID</Label>
            <Input
              value={formData.rule_value.cohort_id || ''}
              onChange={(e) => handleRuleValueChange('cohort_id', e.target.value)}
              placeholder="Enter cohort UUID"
            />
          </div>
        );
      case 'certification_required':
        return (
          <div className="space-y-2">
            <Label>Certification Name</Label>
            <Input
              value={formData.rule_value.certification_name || ''}
              onChange={(e) => handleRuleValueChange('certification_name', e.target.value)}
              placeholder="e.g., AWS Certified Developer"
            />
          </div>
        );
      default:
        return null;
    }
  };

  const formatRuleValue = (rule: EligibilityRule) => {
    const value = rule.rule_value;
    switch (rule.rule_type) {
      case 'course_completed':
      case 'course_enrolled':
        return `Course: ${value.course_id?.slice(0, 8)}...`;
      case 'assessment_score_min':
      case 'min_readiness_score':
        return `Min: ${value.min_score}%`;
      case 'cohort_member':
        return `Cohort: ${value.cohort_id?.slice(0, 8)}...`;
      case 'certification_required':
        return value.certification_name;
      default:
        return JSON.stringify(value);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Eligibility Rules
          </CardTitle>
          <CardDescription>
            Define requirements learners must meet to apply
          </CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Rule
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingRule ? 'Edit Eligibility Rule' : 'Create Eligibility Rule'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {!targetType && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Target Type</Label>
                    <Select
                      value={formData.target_type}
                      onValueChange={(value) => setFormData({ ...formData, target_type: value as any })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="job">Job</SelectItem>
                        <SelectItem value="internship">Internship</SelectItem>
                        <SelectItem value="cohort">Cohort</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Target ID</Label>
                    <Input
                      value={formData.target_id}
                      onChange={(e) => setFormData({ ...formData, target_id: e.target.value })}
                      placeholder="UUID..."
                    />
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Label>Rule Type</Label>
                <Select
                  value={formData.rule_type}
                  onValueChange={(value) => setFormData({ 
                    ...formData, 
                    rule_type: value as EligibilityRuleType,
                    rule_value: {}
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ruleTypeLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  {ruleTypeDescriptions[formData.rule_type]}
                </p>
              </div>
              {renderRuleValueInputs()}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Input
                    type="number"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <Switch
                    checked={formData.is_mandatory}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_mandatory: checked })}
                  />
                  <Label>Mandatory</Label>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Custom Error Message</Label>
                <Input
                  value={formData.error_message}
                  onChange={(e) => setFormData({ ...formData, error_message: e.target.value })}
                  placeholder="Message shown when rule is not met..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.target_id && !targetId}>
                {editingRule ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : rules.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No eligibility rules defined</p>
            <p className="text-sm">Add rules to control who can apply</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rule Type</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Mandatory</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rules.map((rule) => (
                <TableRow key={rule.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{ruleTypeLabels[rule.rule_type]}</p>
                      {rule.error_message && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {rule.error_message}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <code className="text-sm bg-muted px-2 py-1 rounded">
                      {formatRuleValue(rule)}
                    </code>
                  </TableCell>
                  <TableCell>{rule.priority}</TableCell>
                  <TableCell>
                    {rule.is_mandatory ? (
                      <Badge variant="destructive" className="flex items-center gap-1 w-fit">
                        <AlertTriangle className="h-3 w-3" />
                        Required
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                        <CheckCircle className="h-3 w-3" />
                        Optional
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(rule)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(rule.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
