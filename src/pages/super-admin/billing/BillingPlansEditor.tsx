/**
 * Billing Plans Editor - Super Admin
 * CRUD operations for subscription plans with audit logging
 */

import React, { useState } from 'react';
import { useBillingPlansEditor, BillingPlan, CreatePlanInput } from '@/hooks/super-admin/useBillingPlansEditor';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Loader2, Package } from 'lucide-react';
import { formatNGN } from '@/lib/billing/proration';

export default function BillingPlansEditor() {
  const {
    plans,
    isLoading,
    isCreating,
    isUpdating,
    createPlan,
    updatePlan,
    togglePlanActive
  } = useBillingPlansEditor();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<BillingPlan | null>(null);
  const [formData, setFormData] = useState<Partial<CreatePlanInput>>({
    name: '',
    description: '',
    base_price: 0,
    billing_period: 'monthly',
    price_per_seat: 0,
    included_seats: 1,
    features: []
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingPlan) {
      updatePlan({
        id: editingPlan.id,
        ...formData
      });
    } else {
      createPlan(formData as CreatePlanInput);
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      base_price: 0,
      billing_period: 'monthly',
      price_per_seat: 0,
      included_seats: 1,
      features: []
    });
    setEditingPlan(null);
  };

  const openEditDialog = (plan: BillingPlan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      description: plan.description || '',
      base_price: plan.base_price || plan.base_amount || 0,
      billing_period: plan.billing_period || plan.billing_interval || 'monthly',
      price_per_seat: plan.price_per_seat || plan.seat_price || 0,
      included_seats: plan.included_seats || 1,
      max_seats: plan.max_seats || undefined,
      features: plan.features || [],
      sort_order: plan.sort_order
    });
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Subscription Plans</h1>
          <p className="text-muted-foreground">
            Manage pricing tiers, features, and seat configurations
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingPlan ? 'Edit Plan' : 'Create New Plan'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Plan Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Professional"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billing_period">Billing Period</Label>
                  <Select
                    value={formData.billing_period}
                    onValueChange={(value) => setFormData({ ...formData, billing_period: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="annual">Annual</SelectItem>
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
                  placeholder="Brief description of this plan"
                />
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="base_price">Base Price (₦)</Label>
                  <Input
                    id="base_price"
                    type="number"
                    min="0"
                    step="100"
                    value={formData.base_price}
                    onChange={(e) => setFormData({ ...formData, base_price: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price_per_seat">Price Per Seat (₦)</Label>
                  <Input
                    id="price_per_seat"
                    type="number"
                    min="0"
                    step="100"
                    value={formData.price_per_seat}
                    onChange={(e) => setFormData({ ...formData, price_per_seat: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="included_seats">Included Seats</Label>
                  <Input
                    id="included_seats"
                    type="number"
                    min="1"
                    value={formData.included_seats}
                    onChange={(e) => setFormData({ ...formData, included_seats: parseInt(e.target.value) || 1 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max_seats">Max Seats (optional)</Label>
                  <Input
                    id="max_seats"
                    type="number"
                    min="1"
                    value={formData.max_seats || ''}
                    onChange={(e) => setFormData({ ...formData, max_seats: parseInt(e.target.value) || undefined })}
                    placeholder="Unlimited"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sort_order">Display Order</Label>
                <Input
                  id="sort_order"
                  type="number"
                  value={formData.sort_order || 100}
                  onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 100 })}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isCreating || isUpdating}>
                  {(isCreating || isUpdating) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingPlan ? 'Update Plan' : 'Create Plan'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Active Plans
          </CardTitle>
          <CardDescription>
            {plans.length} plan{plans.length !== 1 ? 's' : ''} configured
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Billing</TableHead>
                <TableHead className="text-right">Base Price</TableHead>
                <TableHead className="text-right">Per Seat</TableHead>
                <TableHead>Seats</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plans.map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{plan.name}</p>
                      {plan.description && (
                        <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                          {plan.description}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {plan.billing_period || plan.billing_interval || 'monthly'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatNGN(plan.base_price || plan.base_amount || 0)}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatNGN(plan.price_per_seat || plan.seat_price || 0)}
                  </TableCell>
                  <TableCell>
                    {plan.included_seats || 1}
                    {plan.max_seats ? ` - ${plan.max_seats}` : '+'}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={plan.is_active}
                      onCheckedChange={(checked) => togglePlanActive({ id: plan.id, isActive: checked })}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(plan)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {plans.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    No plans configured. Create your first plan to get started.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
