import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Plus } from 'lucide-react';
import { ClientData } from '../hooks/useClients';
import { UseMutationResult } from '@tanstack/react-query';

interface AddClientDialogProps {
  addClientMutation: UseMutationResult<any, Error, Partial<ClientData>, unknown>;
}

const AddClientDialog: React.FC<AddClientDialogProps> = ({ addClientMutation }) => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    client_type: 'business' as 'business' | 'individual',
    first_name: '',
    last_name: '',
    company_name: '',
    display_name: '',
    email: '',
    phone: '',
    tax_rule: '',
    currency: 'NGN',
    accounts_receivable: '',
    opening_balance: 0,
    credit_limit: 0,
    payment_terms: 'net_30' as const,
    portal_enabled: true,
    portal_language: 'en',
    reporting_tags: [] as string[],
    remarks: '',
    is_active: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Transform to match database schema
    const clientData = {
      company_name: formData.company_name || `${formData.first_name} ${formData.last_name}`.trim(),
      contact_person: formData.client_type === 'business' ? 
        `${formData.first_name} ${formData.last_name}`.trim() : 
        formData.company_name,
      email: formData.email,
      phone: formData.phone,
      is_active: formData.is_active,
    };

    await addClientMutation.mutateAsync(clientData);
    setOpen(false);
    setFormData({
      client_type: 'business',
      first_name: '',
      last_name: '',
      company_name: '',
      display_name: '',
      email: '',
      phone: '',
      tax_rule: '',
      currency: 'NGN',
      accounts_receivable: '',
      opening_balance: 0,
      credit_limit: 0,
      payment_terms: 'net_30',
      portal_enabled: true,
      portal_language: 'en',
      reporting_tags: [],
      remarks: '',
      is_active: true,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Client
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Client</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Client Type */}
          <div className="space-y-2">
            <Label htmlFor="client_type">Customer Type *</Label>
            <Select 
              value={formData.client_type} 
              onValueChange={(value: 'business' | 'individual') => 
                setFormData(prev => ({ ...prev, client_type: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="business">Business</SelectItem>
                <SelectItem value="individual">Individual</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Name Fields */}
          {formData.client_type === 'individual' ? (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name *</Label>
                <Input
                  id="first_name"
                  value={formData.first_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  value={formData.last_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                  required
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="company_name">Company Name *</Label>
              <Input
                id="company_name"
                value={formData.company_name}
                onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                required
              />
            </div>
          )}

          {/* Display Name */}
          <div className="space-y-2">
            <Label htmlFor="display_name">Display Name *</Label>
            <Input
              id="display_name"
              value={formData.display_name}
              onChange={(e) => setFormData(prev => ({ ...prev, display_name: e.target.value }))}
              placeholder={formData.client_type === 'business' 
                ? formData.company_name 
                : `${formData.first_name} ${formData.last_name}`.trim()
              }
            />
            <p className="text-xs text-muted-foreground">
              This name will be displayed on all transactions for this customer
            </p>
          </div>

          {/* Contact Information */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                required
              />
              <p className="text-xs text-muted-foreground">
                Primary contact will receive all transaction emails
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              />
            </div>
          </div>

          {/* Financial Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select 
                value={formData.currency} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NGN">NGN (Nigerian Naira)</SelectItem>
                  <SelectItem value="USD">USD (US Dollar)</SelectItem>
                  <SelectItem value="EUR">EUR (Euro)</SelectItem>
                  <SelectItem value="GBP">GBP (British Pound)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_terms">Payment Terms</Label>
              <Select 
                value={formData.payment_terms} 
                onValueChange={(value: any) => setFormData(prev => ({ ...prev, payment_terms: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="due_on_receipt">Due on Receipt</SelectItem>
                  <SelectItem value="net_15">Net 15</SelectItem>
                  <SelectItem value="net_30">Net 30</SelectItem>
                  <SelectItem value="net_60">Net 60</SelectItem>
                  <SelectItem value="net_90">Net 90</SelectItem>
                  <SelectItem value="cash_on_delivery">Cash on Delivery</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="opening_balance">Opening Balance</Label>
              <Input
                id="opening_balance"
                type="number"
                value={formData.opening_balance}
                onChange={(e) => setFormData(prev => ({ ...prev, opening_balance: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="credit_limit">Credit Limit</Label>
              <Input
                id="credit_limit"
                type="number"
                value={formData.credit_limit}
                onChange={(e) => setFormData(prev => ({ ...prev, credit_limit: Number(e.target.value) }))}
              />
            </div>
          </div>

          {/* Portal Settings */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="portal_enabled">Enable Portal Access</Label>
                <p className="text-xs text-muted-foreground">
                  Give customers access to view transactions and make online payments
                </p>
              </div>
              <Switch
                id="portal_enabled"
                checked={formData.portal_enabled}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, portal_enabled: checked }))}
              />
            </div>

            {formData.portal_enabled && (
              <div className="space-y-2">
                <Label htmlFor="portal_language">Portal Language</Label>
                <Select 
                  value={formData.portal_language} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, portal_language: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="ha">Hausa</SelectItem>
                    <SelectItem value="yo">Yoruba</SelectItem>
                    <SelectItem value="ig">Igbo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Remarks */}
          <div className="space-y-2">
            <Label htmlFor="remarks">Internal Remarks</Label>
            <Textarea
              id="remarks"
              value={formData.remarks}
              onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
              placeholder="Add internal notes about this client..."
              rows={3}
            />
          </div>

          {/* Status */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="is_active">Active Status</Label>
              <p className="text-xs text-muted-foreground">
                Inactive clients won't appear in new transactions
              </p>
            </div>
            <Switch
              id="is_active"
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={addClientMutation.isPending}>
              {addClientMutation.isPending ? 'Adding...' : 'Add Client'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddClientDialog;