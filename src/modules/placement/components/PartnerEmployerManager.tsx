/**
 * Phase 2: Partner Employer Manager Component
 * Admin UI for managing verified hiring organizations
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
import { Building2, Plus, Pencil, Trash2, CheckCircle, XCircle, Globe, Mail } from 'lucide-react';
import { usePartnerEmployers } from '../hooks/usePlacementData';
import type { PartnerEmployer } from '../types/placement';

const tierColors: Record<string, string> = {
  standard: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100',
  premium: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
  strategic: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100'
};

interface PartnerFormData {
  name: string;
  industry: string;
  description: string;
  website: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  partnership_tier: PartnerEmployer['partnership_tier'];
  active_job_slots: number;
}

const defaultFormData: PartnerFormData = {
  name: '',
  industry: '',
  description: '',
  website: '',
  contact_email: '',
  contact_phone: '',
  address: '',
  partnership_tier: 'standard',
  active_job_slots: 5
};

export default function PartnerEmployerManager({ tenantId }: { tenantId?: string }) {
  const { partners, loading, createPartner, updatePartner, verifyPartner, deletePartner } = usePartnerEmployers(tenantId);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<PartnerEmployer | null>(null);
  const [formData, setFormData] = useState<PartnerFormData>(defaultFormData);

  const handleOpenDialog = (partner?: PartnerEmployer) => {
    if (partner) {
      setEditingPartner(partner);
      setFormData({
        name: partner.name,
        industry: partner.industry || '',
        description: partner.description || '',
        website: partner.website || '',
        contact_email: partner.contact_email || '',
        contact_phone: partner.contact_phone || '',
        address: partner.address || '',
        partnership_tier: partner.partnership_tier,
        active_job_slots: partner.active_job_slots
      });
    } else {
      setEditingPartner(null);
      setFormData(defaultFormData);
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    const partnerData = {
      ...formData,
      tenant_id: tenantId || 'default',
      active_job_slots: Number(formData.active_job_slots) || 5
    };

    if (editingPartner) {
      await updatePartner(editingPartner.id, partnerData);
    } else {
      await createPartner(partnerData);
    }

    setIsDialogOpen(false);
    setFormData(defaultFormData);
    setEditingPartner(null);
  };

  const handleVerify = async (id: string, currentStatus: boolean) => {
    await verifyPartner(id, !currentStatus);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this partner employer?')) {
      await deletePartner(id);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Partner Employers
          </CardTitle>
          <CardDescription>
            Manage verified hiring organizations for placement programs
          </CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Partner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingPartner ? 'Edit Partner Employer' : 'Add Partner Employer'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto">
              <div className="space-y-2">
                <Label htmlFor="name">Company Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Safaricom PLC"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="industry">Industry</Label>
                  <Input
                    id="industry"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    placeholder="e.g., Technology"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="partnership_tier">Partnership Tier</Label>
                  <Select
                    value={formData.partnership_tier}
                    onValueChange={(value) => setFormData({ ...formData, partnership_tier: value as PartnerEmployer['partnership_tier'] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="premium">Premium</SelectItem>
                      <SelectItem value="strategic">Strategic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the company..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="active_job_slots">Job Slots</Label>
                  <Input
                    id="active_job_slots"
                    type="number"
                    value={formData.active_job_slots}
                    onChange={(e) => setFormData({ ...formData, active_job_slots: parseInt(e.target.value) || 5 })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contact_email">Contact Email</Label>
                  <Input
                    id="contact_email"
                    type="email"
                    value={formData.contact_email}
                    onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                    placeholder="hr@company.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact_phone">Contact Phone</Label>
                  <Input
                    id="contact_phone"
                    value={formData.contact_phone}
                    onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                    placeholder="+254..."
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Physical address..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.name}>
                {editingPartner ? 'Update' : 'Add Partner'}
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
        ) : partners.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No partner employers yet</p>
            <p className="text-sm">Add partner employers to enable placement pipelines</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Industry</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead>Verified</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {partners.map((partner) => (
                <TableRow key={partner.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{partner.name}</p>
                      {partner.website && (
                        <a
                          href={partner.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline flex items-center gap-1"
                        >
                          <Globe className="h-3 w-3" />
                          Website
                        </a>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{partner.industry || '-'}</TableCell>
                  <TableCell>
                    <Badge className={tierColors[partner.partnership_tier]}>
                      {partner.partnership_tier}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleVerify(partner.id, partner.verified)}
                      className={partner.verified ? 'text-green-600' : 'text-muted-foreground'}
                    >
                      {partner.verified ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        <XCircle className="h-5 w-5" />
                      )}
                    </Button>
                  </TableCell>
                  <TableCell>
                    {partner.contact_email && (
                      <a
                        href={`mailto:${partner.contact_email}`}
                        className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
                      >
                        <Mail className="h-3 w-3" />
                        {partner.contact_email}
                      </a>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(partner)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(partner.id)}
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
