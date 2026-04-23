
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Building, Mail, Phone, MapPin, Edit2, Save, X } from 'lucide-react';
import { ClientData } from '../hooks/useClients';
import { UseMutationResult } from '@tanstack/react-query';

interface ClientDetailProps {
  client: ClientData;
  onBack: () => void;
  updateClientMutation: UseMutationResult<any, Error, Partial<ClientData> & { id: string }, unknown>;
}

const ClientDetail: React.FC<ClientDetailProps> = ({ 
  client, 
  onBack,
  updateClientMutation 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(client);

  const handleSave = async () => {
    try {
      await updateClientMutation.mutateAsync(formData);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update client:', error);
    }
  };

  const handleCancel = () => {
    setFormData(client);
    setIsEditing(false);
  };

  const handleInputChange = (field: keyof ClientData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onBack}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Clients
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{client.company_name}</h1>
            <p className="text-muted-foreground">
              Business Client • {client.primary_contact_name || client.company_name}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={client.is_active ? "default" : "secondary"}>
            {client.is_active ? "Active" : "Inactive"}
          </Badge>
          <Badge variant="outline">
            Business
          </Badge>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} className="gap-2">
              <Edit2 className="h-4 w-4" />
              Edit Client
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button onClick={handleSave} size="sm" className="gap-2">
                <Save className="h-4 w-4" />
                Save
              </Button>
              <Button onClick={handleCancel} variant="outline" size="sm" className="gap-2">
                <X className="h-4 w-4" />
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Company Name</Label>
                  {isEditing ? (
                    <Input
                      value={formData.company_name}
                      onChange={(e) => handleInputChange('company_name', e.target.value)}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{client.company_name}</p>
                  )}
                </div>
                <div>
                  <Label>Primary Contact</Label>
                  {isEditing ? (
                    <Input
                      value={formData.primary_contact_name || ''}
                      onChange={(e) => handleInputChange('primary_contact_name', e.target.value)}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{client.primary_contact_name || 'Not specified'}</p>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Email</Label>
                  {isEditing ? (
                    <Input
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      {client.email || 'Not provided'}
                    </p>
                  )}
                </div>
                <div>
                  <Label>Phone</Label>
                  {isEditing ? (
                    <Input
                      value={formData.phone || ''}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      {client.phone || 'Not provided'}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label>Address</Label>
                {isEditing ? (
                  <Textarea
                    value={typeof formData.address === 'string' ? formData.address : ''}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    rows={2}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {typeof client.address === 'string' ? client.address : 'Not provided'}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Financial Information */}
          <Card>
            <CardHeader>
              <CardTitle>Financial Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Credit Limit</Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={formData.credit_limit}
                      onChange={(e) => handleInputChange('credit_limit', parseFloat(e.target.value) || 0)}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {client.credit_limit} {client.currency}
                    </p>
                  )}
                </div>
                <div>
                  <Label>Annual Revenue</Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={formData.annual_revenue || 0}
                      onChange={(e) => handleInputChange('annual_revenue', parseFloat(e.target.value) || 0)}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {client.annual_revenue || 0} {client.currency}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Payment Terms</Label>
                  {isEditing ? (
                    <Input
                      value={formData.payment_terms || ''}
                      onChange={(e) => handleInputChange('payment_terms', e.target.value)}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{client.payment_terms || 'Not specified'}</p>
                  )}
                </div>
                <div>
                  <Label>Currency</Label>
                  {isEditing ? (
                    <Input
                      value={formData.currency}
                      onChange={(e) => handleInputChange('currency', e.target.value)}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">{client.currency}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Notes</Label>
                {isEditing ? (
                  <Textarea
                    value={formData.notes || ''}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    rows={3}
                    placeholder="Add notes about this client..."
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {client.notes || 'No notes available'}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Lifecycle Stage</Label>
                <p className="text-sm font-medium">{client.lifecycle_stage || 'Not set'}</p>
              </div>
              
              <div>
                <Label>Industry</Label>
                <p className="text-sm text-muted-foreground">{client.industry || 'Not specified'}</p>
              </div>
              
              <div>
                <Label>Company Size</Label>
                <p className="text-sm text-muted-foreground">{client.company_size || 'Not specified'}</p>
              </div>
              
              <div>
                <Label>Total Value</Label>
                <p className="text-sm text-muted-foreground">
                  {client.total_value || 0} {client.currency}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">No recent activity</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ClientDetail;
