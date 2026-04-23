/**
 * Billing Coupons Manager - Super Admin
 * Create and manage discount coupons with audit logging
 */

import React, { useState } from 'react';
import { useBillingCoupons, CreateCouponInput } from '@/hooks/super-admin/useBillingCoupons';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Loader2, Ticket, Percent, DollarSign } from 'lucide-react';
import { formatNGN } from '@/lib/billing/proration';
import { format } from 'date-fns';

const SERVICE_TYPE_OPTIONS = [
  { value: 'meeting-room', label: 'Meeting Room' },
  { value: 'training-room', label: 'Training Room' },
  { value: 'private-office', label: 'Private Office' },
  { value: 'coworking-space', label: 'Coworking Space' },
];

export default function BillingCouponsManager() {
  const {
    coupons,
    isLoading,
    isCreating,
    createCoupon,
    toggleCouponActive
  } = useBillingCoupons();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<CreateCouponInput> & { service_types?: string[]; min_order_amount?: number }>({
    code: '',
    description: '',
    discount_type: 'percent',
    discount_value: 0,
    max_redemptions: undefined,
    valid_from: '',
    valid_until: '',
    service_types: [],
    min_order_amount: 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCoupon({
      code: formData.code || '',
      description: formData.description,
      discount_type: formData.discount_type as 'percent' | 'fixed',
      discount_value: formData.discount_value || 0,
      max_redemptions: formData.max_redemptions,
      valid_from: formData.valid_from || undefined,
      valid_until: formData.valid_until || undefined,
      applies_to: {
        service_types: formData.service_types || [],
        min_order_amount: formData.min_order_amount || 0,
      } as any,
    });
    setIsDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      discount_type: 'percent',
      discount_value: 0,
      max_redemptions: undefined,
      valid_from: '',
      valid_until: '',
      service_types: [],
      min_order_amount: 0,
    });
  };

  const toggleServiceType = (value: string) => {
    const current = formData.service_types || [];
    if (current.includes(value)) {
      setFormData({ ...formData, service_types: current.filter(s => s !== value) });
    } else {
      setFormData({ ...formData, service_types: [...current, value] });
    }
  };

  const formatDiscount = (coupon: { discount_type: string; discount_value: number }) => {
    if (coupon.discount_type === 'percent') {
      return `${coupon.discount_value}%`;
    }
    return formatNGN(coupon.discount_value);
  };

  const getCouponStatus = (coupon: { is_active: boolean; valid_until: string | null; max_redemptions: number | null; redeemed_count: number }) => {
    if (!coupon.is_active) return { label: 'Inactive', variant: 'secondary' as const };
    if (coupon.valid_until && new Date(coupon.valid_until) < new Date()) {
      return { label: 'Expired', variant: 'destructive' as const };
    }
    if (coupon.max_redemptions && coupon.redeemed_count >= coupon.max_redemptions) {
      return { label: 'Exhausted', variant: 'outline' as const };
    }
    return { label: 'Active', variant: 'default' as const };
  };

  const getServiceTypeBadges = (coupon: any) => {
    const appliesTo = coupon.applies_to as any;
    const types = appliesTo?.service_types || (coupon as any).service_types || [];
    if (!types.length) return <span className="text-muted-foreground text-xs">All services</span>;
    return (
      <div className="flex flex-wrap gap-1">
        {types.map((t: string) => (
          <Badge key={t} variant="outline" className="text-xs">
            {t.replace('-', ' ')}
          </Badge>
        ))}
      </div>
    );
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
          <h1 className="text-2xl font-bold">Discount Coupons</h1>
          <p className="text-muted-foreground">
            Create and manage promotional discount codes for workspace bookings
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Coupon
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Coupon</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Coupon Code</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g., SAVE20"
                  className="uppercase"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Internal description for this coupon"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Discount Type</Label>
                  <Select
                    value={formData.discount_type}
                    onValueChange={(value) => setFormData({ ...formData, discount_type: value as 'percent' | 'fixed' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percent">
                        <div className="flex items-center gap-2">
                          <Percent className="h-4 w-4" />
                          Percentage
                        </div>
                      </SelectItem>
                      <SelectItem value="fixed">
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4" />
                          Fixed Amount
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="discount_value">
                    {formData.discount_type === 'percent' ? 'Discount %' : 'Amount (₦)'}
                  </Label>
                  <Input
                    id="discount_value"
                    type="number"
                    min="0"
                    max={formData.discount_type === 'percent' ? 100 : undefined}
                    value={formData.discount_value}
                    onChange={(e) => setFormData({ ...formData, discount_value: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
              </div>

              {/* Service Types Filter */}
              <div className="space-y-2">
                <Label>Applicable Service Types</Label>
                <p className="text-xs text-muted-foreground">Leave empty to apply to all services</p>
                <div className="grid grid-cols-2 gap-2">
                  {SERVICE_TYPE_OPTIONS.map((opt) => (
                    <div key={opt.value} className="flex items-center gap-2">
                      <Checkbox
                        id={`svc-${opt.value}`}
                        checked={formData.service_types?.includes(opt.value) || false}
                        onCheckedChange={() => toggleServiceType(opt.value)}
                      />
                      <label htmlFor={`svc-${opt.value}`} className="text-sm cursor-pointer">
                        {opt.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Min Order Amount */}
              <div className="space-y-2">
                <Label htmlFor="min_order_amount">Minimum Order Amount (₦)</Label>
                <Input
                  id="min_order_amount"
                  type="number"
                  min="0"
                  value={formData.min_order_amount || ''}
                  onChange={(e) => setFormData({ ...formData, min_order_amount: parseFloat(e.target.value) || 0 })}
                  placeholder="0 = no minimum"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="max_redemptions">Max Redemptions (optional)</Label>
                <Input
                  id="max_redemptions"
                  type="number"
                  min="1"
                  value={formData.max_redemptions || ''}
                  onChange={(e) => setFormData({ ...formData, max_redemptions: parseInt(e.target.value) || undefined })}
                  placeholder="Unlimited"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="valid_from">Valid From</Label>
                  <Input
                    id="valid_from"
                    type="datetime-local"
                    value={formData.valid_from}
                    onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="valid_until">Valid Until</Label>
                  <Input
                    id="valid_until"
                    type="datetime-local"
                    value={formData.valid_until}
                    onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Create Coupon
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ticket className="h-5 w-5" />
            All Coupons
          </CardTitle>
          <CardDescription>
            {coupons.length} coupon{coupons.length !== 1 ? 's' : ''} total
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Services</TableHead>
                <TableHead>Redemptions</TableHead>
                <TableHead>Valid Until</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.map((coupon) => {
                const status = getCouponStatus(coupon);
                return (
                  <TableRow key={coupon.id}>
                    <TableCell>
                      <div>
                        <p className="font-mono font-medium">{coupon.code}</p>
                        {coupon.description && (
                          <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                            {coupon.description}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {formatDiscount(coupon)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {getServiceTypeBadges(coupon)}
                    </TableCell>
                    <TableCell>
                      {coupon.redeemed_count}
                      {coupon.max_redemptions ? ` / ${coupon.max_redemptions}` : ''}
                    </TableCell>
                    <TableCell>
                      {coupon.valid_until 
                        ? format(new Date(coupon.valid_until), 'MMM d, yyyy')
                        : 'No expiry'
                      }
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Switch
                        checked={coupon.is_active}
                        onCheckedChange={(checked) => toggleCouponActive({ id: coupon.id, isActive: checked })}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
              {coupons.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    No coupons created yet. Create your first coupon to get started.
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
