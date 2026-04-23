/**
 * Phase 2: Internship Manager Component
 * Admin UI for managing internship roles
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Briefcase, Plus, Pencil, Trash2, Clock, MapPin, DollarSign } from 'lucide-react';
import { useInternshipRoles, usePartnerEmployers } from '../hooks/usePlacementData';
import type { InternshipRole } from '../types/placement';

const statusColors: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground',
  open: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
  closed: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
  filled: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100'
};

interface InternshipFormData {
  title: string;
  description: string;
  partner_employer_id: string;
  duration_months: number;
  stipend_amount: string;
  stipend_currency: string;
  is_paid: boolean;
  is_remote: boolean;
  location: string;
  slots_available: number;
  status: InternshipRole['status'];
  start_date: string;
  application_deadline: string;
}

const defaultFormData: InternshipFormData = {
  title: '',
  description: '',
  partner_employer_id: '',
  duration_months: 3,
  stipend_amount: '',
  stipend_currency: 'KES',
  is_paid: true,
  is_remote: false,
  location: '',
  slots_available: 1,
  status: 'draft',
  start_date: '',
  application_deadline: ''
};

export default function InternshipManager({ tenantId }: { tenantId?: string }) {
  const { internships, loading, createInternship, updateInternship, deleteInternship } = useInternshipRoles(tenantId);
  const { partners } = usePartnerEmployers(tenantId);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingInternship, setEditingInternship] = useState<InternshipRole | null>(null);
  const [formData, setFormData] = useState<InternshipFormData>(defaultFormData);

  const handleOpenDialog = (internship?: InternshipRole) => {
    if (internship) {
      setEditingInternship(internship);
      setFormData({
        title: internship.title,
        description: internship.description || '',
        partner_employer_id: internship.partner_employer_id || '',
        duration_months: internship.duration_months,
        stipend_amount: internship.stipend_amount?.toString() || '',
        stipend_currency: internship.stipend_currency,
        is_paid: internship.is_paid,
        is_remote: internship.is_remote,
        location: internship.location || '',
        slots_available: internship.slots_available,
        status: internship.status,
        start_date: internship.start_date || '',
        application_deadline: internship.application_deadline || ''
      });
    } else {
      setEditingInternship(null);
      setFormData(defaultFormData);
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    const internshipData = {
      ...formData,
      tenant_id: tenantId || 'default',
      duration_months: Number(formData.duration_months) || 3,
      stipend_amount: formData.stipend_amount ? parseFloat(formData.stipend_amount) : undefined,
      slots_available: Number(formData.slots_available) || 1,
      partner_employer_id: formData.partner_employer_id || undefined,
      start_date: formData.start_date || undefined,
      application_deadline: formData.application_deadline || undefined
    };

    if (editingInternship) {
      await updateInternship(editingInternship.id, internshipData);
    } else {
      await createInternship(internshipData);
    }

    setIsDialogOpen(false);
    setFormData(defaultFormData);
    setEditingInternship(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this internship role?')) {
      await deleteInternship(id);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Internship Roles
          </CardTitle>
          <CardDescription>
            Manage internship opportunities for placement programs
          </CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              New Internship
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingInternship ? 'Edit Internship Role' : 'Create Internship Role'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto">
              <div className="space-y-2">
                <Label htmlFor="title">Role Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Software Engineering Intern"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="partner">Partner Employer</Label>
                <Select
                  value={formData.partner_employer_id}
                  onValueChange={(value) => setFormData({ ...formData, partner_employer_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select employer..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No specific employer</SelectItem>
                    {partners.map((partner) => (
                      <SelectItem key={partner.id} value={partner.id}>
                        {partner.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the internship role..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration_months">Duration (months)</Label>
                  <Input
                    id="duration_months"
                    type="number"
                    value={formData.duration_months}
                    onChange={(e) => setFormData({ ...formData, duration_months: parseInt(e.target.value) || 3 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slots_available">Available Slots</Label>
                  <Input
                    id="slots_available"
                    type="number"
                    value={formData.slots_available}
                    onChange={(e) => setFormData({ ...formData, slots_available: parseInt(e.target.value) || 1 })}
                  />
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.is_paid}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_paid: checked })}
                  />
                  <Label>Paid Internship</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.is_remote}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_remote: checked })}
                  />
                  <Label>Remote</Label>
                </div>
              </div>
              {formData.is_paid && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="stipend_amount">Stipend Amount</Label>
                    <Input
                      id="stipend_amount"
                      type="number"
                      value={formData.stipend_amount}
                      onChange={(e) => setFormData({ ...formData, stipend_amount: e.target.value })}
                      placeholder="e.g., 30000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stipend_currency">Currency</Label>
                    <Select
                      value={formData.stipend_currency}
                      onValueChange={(value) => setFormData({ ...formData, stipend_currency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="KES">KES</SelectItem>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Nairobi, Kenya"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="application_deadline">Application Deadline</Label>
                  <Input
                    id="application_deadline"
                    type="date"
                    value={formData.application_deadline}
                    onChange={(e) => setFormData({ ...formData, application_deadline: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value as InternshipRole['status'] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                    <SelectItem value="filled">Filled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.title}>
                {editingInternship ? 'Update' : 'Create'}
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
        ) : internships.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No internship roles yet</p>
            <p className="text-sm">Create internship roles to enable learner placements</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Partner</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Stipend</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {internships.map((internship) => (
                <TableRow key={internship.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{internship.title}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {internship.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {internship.location}
                          </span>
                        )}
                        {internship.is_remote && (
                          <Badge variant="outline" className="text-xs">Remote</Badge>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {internship.partner_employer?.name || '-'}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      {internship.duration_months} months
                    </div>
                  </TableCell>
                  <TableCell>
                    {internship.is_paid && internship.stipend_amount ? (
                      <div className="flex items-center gap-1 text-sm">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        {internship.stipend_currency} {internship.stipend_amount.toLocaleString()}
                      </div>
                    ) : internship.is_paid ? (
                      <span className="text-sm text-muted-foreground">Paid (TBD)</span>
                    ) : (
                      <span className="text-sm text-muted-foreground">Unpaid</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[internship.status]}>
                      {internship.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(internship)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(internship.id)}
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
