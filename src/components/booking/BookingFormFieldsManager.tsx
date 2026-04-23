import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useBookingFormFields, BookingFormField } from '@/hooks/useBookingFormFields';
import { Settings, Plus, Trash2, GripVertical } from 'lucide-react';

interface BookingFormFieldsManagerProps {
  workspaceId: string;
  serviceId: string;
}

const FIELD_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'textarea', label: 'Text Area' },
  { value: 'select', label: 'Dropdown' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'phone', label: 'Phone' },
  { value: 'email', label: 'Email' },
];

export const BookingFormFieldsManager: React.FC<BookingFormFieldsManagerProps> = ({
  workspaceId,
  serviceId,
}) => {
  const { fields, isLoading, createField, updateField, deleteField } = useBookingFormFields(serviceId, workspaceId);

  const [newLabel, setNewLabel] = useState('');
  const [newType, setNewType] = useState<string>('text');
  const [newRequired, setNewRequired] = useState(false);
  const [newOptions, setNewOptions] = useState('');

  const handleAdd = () => {
    if (!newLabel.trim()) return;
    const fieldKey = newLabel.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    createField({
      workspace_id: workspaceId,
      service_id: serviceId,
      field_key: fieldKey,
      label: newLabel.trim(),
      field_type: newType as any,
      required: newRequired,
      options: newType === 'select' ? newOptions.split(',').map(o => o.trim()).filter(Boolean) : null,
      order_index: fields.length,
      is_active: true,
    });
    setNewLabel('');
    setNewType('text');
    setNewRequired(false);
    setNewOptions('');
  };

  if (isLoading) {
    return <div className="animate-pulse h-32 bg-muted rounded-lg" />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Settings className="h-5 w-5 text-primary" />
          Booking Form Fields
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Existing fields */}
        {fields.length === 0 && (
          <p className="text-sm text-muted-foreground">No custom fields configured. Add fields below.</p>
        )}
        {fields.map((field) => (
          <div key={field.id} className="flex items-center gap-3 p-3 rounded-lg border bg-card">
            <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{field.label}</p>
              <div className="flex gap-2 mt-1">
                <Badge variant="outline" className="text-xs">{field.field_type}</Badge>
                {field.required && <Badge variant="destructive" className="text-xs">Required</Badge>}
              </div>
            </div>
            <Switch
              checked={field.is_active}
              onCheckedChange={(checked) => updateField({ id: field.id, is_active: checked })}
            />
            <Button variant="ghost" size="icon" onClick={() => deleteField(field.id)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}

        {/* Add new field */}
        <div className="pt-4 border-t space-y-3">
          <p className="text-sm font-medium">Add New Field</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Label</Label>
              <Input value={newLabel} onChange={e => setNewLabel(e.target.value)} placeholder="e.g. Company Name" />
            </div>
            <div>
              <Label className="text-xs">Type</Label>
              <Select value={newType} onValueChange={setNewType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FIELD_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {newType === 'select' && (
            <div>
              <Label className="text-xs">Options (comma-separated)</Label>
              <Input value={newOptions} onChange={e => setNewOptions(e.target.value)} placeholder="Option 1, Option 2, Option 3" />
            </div>
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Switch checked={newRequired} onCheckedChange={setNewRequired} />
              <Label className="text-sm">Required</Label>
            </div>
            <Button size="sm" onClick={handleAdd} disabled={!newLabel.trim()}>
              <Plus className="h-4 w-4 mr-1" /> Add Field
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
