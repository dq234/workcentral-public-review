import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Calendar } from '@/components/ui/calendar';
import { 
  PenTool, 
  Type, 
  Calendar as CalendarIcon, 
  CheckSquare, 
  Circle, 
  Hash,
  AtSign,
  Phone,
  DollarSign,
  Paperclip,
  Image,
  FileText,
  MapPin,
  Settings,
  Plus,
  X,
  Trash2
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export interface AdvancedField {
  id: string;
  type: 'signature' | 'initial' | 'text' | 'date' | 'checkbox' | 'radio' | 'dropdown' | 'number' | 'email' | 'phone' | 'currency' | 'attachment' | 'image' | 'address';
  label: string;
  placeholder?: string;
  required: boolean;
  readonly: boolean;
  defaultValue?: string | boolean | Date;
  options?: string[]; // For radio, dropdown
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    min?: number;
    max?: number;
  };
  formatting?: {
    currency?: string;
    dateFormat?: string;
    phoneFormat?: string;
  };
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
    page: number;
  };
  assignedTo?: string; // Email of signer
  conditionalLogic?: {
    showIf?: {
      fieldId: string;
      value: string | boolean;
    }[];
  };
}

interface AdvancedFieldTypesProps {
  fields: AdvancedField[];
  onFieldsChange: (fields: AdvancedField[]) => void;
  selectedField?: AdvancedField | null;
  onFieldSelect: (field: AdvancedField | null) => void;
}

const FIELD_TYPES = [
  { type: 'signature', label: 'Signature', icon: PenTool, color: 'text-blue-600' },
  { type: 'initial', label: 'Initial', icon: PenTool, color: 'text-blue-500' },
  { type: 'text', label: 'Text', icon: Type, color: 'text-gray-600' },
  { type: 'date', label: 'Date', icon: CalendarIcon, color: 'text-green-600' },
  { type: 'checkbox', label: 'Checkbox', icon: CheckSquare, color: 'text-purple-600' },
  { type: 'radio', label: 'Radio Button', icon: Circle, color: 'text-purple-500' },
  { type: 'dropdown', label: 'Dropdown', icon: Settings, color: 'text-indigo-600' },
  { type: 'number', label: 'Number', icon: Hash, color: 'text-orange-600' },
  { type: 'email', label: 'Email', icon: AtSign, color: 'text-red-600' },
  { type: 'phone', label: 'Phone', icon: Phone, color: 'text-teal-600' },
  { type: 'currency', label: 'Currency', icon: DollarSign, color: 'text-green-500' },
  { type: 'attachment', label: 'Attachment', icon: Paperclip, color: 'text-yellow-600' },
  { type: 'image', label: 'Image', icon: Image, color: 'text-pink-600' },
  { type: 'address', label: 'Address', icon: MapPin, color: 'text-cyan-600' }
] as const;

const AdvancedFieldTypes: React.FC<AdvancedFieldTypesProps> = ({
  fields,
  onFieldsChange,
  selectedField,
  onFieldSelect
}) => {
  const [draggedFieldType, setDraggedFieldType] = useState<string | null>(null);

  const createField = (type: AdvancedField['type']): AdvancedField => {
    const fieldType = FIELD_TYPES.find(ft => ft.type === type);
    return {
      id: crypto.randomUUID(),
      type,
      label: fieldType?.label || type,
      required: false,
      readonly: false,
      position: {
        x: 100,
        y: 100,
        width: type === 'signature' || type === 'initial' ? 200 : 150,
        height: type === 'signature' || type === 'initial' ? 60 : 40,
        page: 1
      },
      options: type === 'radio' || type === 'dropdown' ? ['Option 1', 'Option 2'] : undefined,
      validation: {},
      formatting: {}
    };
  };

  const addField = (type: AdvancedField['type']) => {
    const newField = createField(type);
    onFieldsChange([...fields, newField]);
    onFieldSelect(newField);
  };

  const updateField = (updatedField: AdvancedField) => {
    const updatedFields = fields.map(field => 
      field.id === updatedField.id ? updatedField : field
    );
    onFieldsChange(updatedFields);
    onFieldSelect(updatedField);
  };

  const deleteField = (fieldId: string) => {
    const updatedFields = fields.filter(field => field.id !== fieldId);
    onFieldsChange(updatedFields);
    onFieldSelect(null);
  };

  const duplicateField = (field: AdvancedField) => {
    const duplicatedField: AdvancedField = {
      ...field,
      id: crypto.randomUUID(),
      label: `${field.label} (Copy)`,
      position: {
        ...field.position,
        x: field.position.x + 20,
        y: field.position.y + 20
      }
    };
    onFieldsChange([...fields, duplicatedField]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Field Types Palette */}
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Field Types</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {FIELD_TYPES.map((fieldType) => {
              const IconComponent = fieldType.icon;
              return (
                <Button
                  key={fieldType.type}
                  variant="outline"
                  className="h-auto p-3 flex flex-col items-center gap-2 hover:bg-accent"
                  onClick={() => addField(fieldType.type as AdvancedField['type'])}
                  draggable
                  onDragStart={() => setDraggedFieldType(fieldType.type)}
                  onDragEnd={() => setDraggedFieldType(null)}
                >
                  <IconComponent className={`h-5 w-5 ${fieldType.color}`} />
                  <span className="text-xs text-center">{fieldType.label}</span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Field Properties */}
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Field Properties</CardTitle>
        </CardHeader>
        <CardContent>
          {selectedField ? (
            <FieldPropertiesEditor
              field={selectedField}
              onUpdate={updateField}
              onDelete={() => deleteField(selectedField.id)}
              onDuplicate={() => duplicateField(selectedField)}
            />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Select a field to edit properties</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Field Preview */}
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Field Preview</CardTitle>
        </CardHeader>
        <CardContent>
          {selectedField ? (
            <FieldPreview field={selectedField} />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Select a field to see preview</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

interface FieldPropertiesEditorProps {
  field: AdvancedField;
  onUpdate: (field: AdvancedField) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

const FieldPropertiesEditor: React.FC<FieldPropertiesEditorProps> = ({
  field,
  onUpdate,
  onDelete,
  onDuplicate
}) => {
  const updateField = (updates: Partial<AdvancedField>) => {
    onUpdate({ ...field, ...updates });
  };

  const updateOptions = (options: string[]) => {
    updateField({ options });
  };

  const addOption = () => {
    const currentOptions = field.options || [];
    updateOptions([...currentOptions, `Option ${currentOptions.length + 1}`]);
  };

  const removeOption = (index: number) => {
    const currentOptions = field.options || [];
    updateOptions(currentOptions.filter((_, i) => i !== index));
  };

  const updateOption = (index: number, value: string) => {
    const currentOptions = field.options || [];
    const newOptions = [...currentOptions];
    newOptions[index] = value;
    updateOptions(newOptions);
  };

  return (
    <div className="space-y-4">
      {/* Basic Properties */}
      <div className="space-y-2">
        <Label htmlFor="field-label">Label</Label>
        <Input
          id="field-label"
          value={field.label}
          onChange={(e) => updateField({ label: e.target.value })}
          placeholder="Field label"
        />
      </div>

      {field.type === 'text' && (
        <div className="space-y-2">
          <Label htmlFor="field-placeholder">Placeholder</Label>
          <Input
            id="field-placeholder"
            value={field.placeholder || ''}
            onChange={(e) => updateField({ placeholder: e.target.value })}
            placeholder="Placeholder text"
          />
        </div>
      )}

      {/* Options for dropdown/radio */}
      {(field.type === 'dropdown' || field.type === 'radio') && (
        <div className="space-y-2">
          <Label>Options</Label>
          <div className="space-y-2">
            {(field.options || []).map((option, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeOption(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={addOption}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Option
            </Button>
          </div>
        </div>
      )}

      {/* Field Settings */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="required">Required</Label>
          <Switch
            id="required"
            checked={field.required}
            onCheckedChange={(checked) => updateField({ required: checked })}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="readonly">Read Only</Label>
          <Switch
            id="readonly"
            checked={field.readonly}
            onCheckedChange={(checked) => updateField({ readonly: checked })}
          />
        </div>
      </div>

      {/* Validation Rules */}
      {(field.type === 'text' || field.type === 'number') && (
        <div className="space-y-4">
          <Label>Validation</Label>
          <div className="grid grid-cols-2 gap-2">
            {field.type === 'text' && (
              <>
                <div className="space-y-1">
                  <Label htmlFor="min-length" className="text-xs">Min Length</Label>
                  <Input
                    id="min-length"
                    type="number"
                    value={field.validation?.minLength || ''}
                    onChange={(e) => updateField({
                      validation: {
                        ...field.validation,
                        minLength: parseInt(e.target.value) || undefined
                      }
                    })}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="max-length" className="text-xs">Max Length</Label>
                  <Input
                    id="max-length"
                    type="number"
                    value={field.validation?.maxLength || ''}
                    onChange={(e) => updateField({
                      validation: {
                        ...field.validation,
                        maxLength: parseInt(e.target.value) || undefined
                      }
                    })}
                    placeholder="100"
                  />
                </div>
              </>
            )}
            
            {field.type === 'number' && (
              <>
                <div className="space-y-1">
                  <Label htmlFor="min-value" className="text-xs">Min Value</Label>
                  <Input
                    id="min-value"
                    type="number"
                    value={field.validation?.min || ''}
                    onChange={(e) => updateField({
                      validation: {
                        ...field.validation,
                        min: parseInt(e.target.value) || undefined
                      }
                    })}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="max-value" className="text-xs">Max Value</Label>
                  <Input
                    id="max-value"
                    type="number"
                    value={field.validation?.max || ''}
                    onChange={(e) => updateField({
                      validation: {
                        ...field.validation,
                        max: parseInt(e.target.value) || undefined
                      }
                    })}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-4 border-t">
        <Button
          variant="outline"
          size="sm"
          onClick={onDuplicate}
          className="flex-1"
        >
          Duplicate
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={onDelete}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

interface FieldPreviewProps {
  field: AdvancedField;
}

const FieldPreview: React.FC<FieldPreviewProps> = ({ field }) => {
  const [date, setDate] = useState<Date>();

  const renderField = () => {
    switch (field.type) {
      case 'signature':
        return (
          <div className="border-2 border-dashed border-blue-200 bg-blue-50 p-4 rounded text-center text-blue-600">
            <PenTool className="h-6 w-6 mx-auto mb-2" />
            <span className="text-sm">Signature Field</span>
          </div>
        );

      case 'initial':
        return (
          <div className="border-2 border-dashed border-blue-200 bg-blue-50 p-2 rounded text-center text-blue-600">
            <span className="text-sm">Initial</span>
          </div>
        );

      case 'text':
        return (
          <Input
            placeholder={field.placeholder || 'Enter text'}
            disabled={field.readonly}
          />
        );

      case 'date':
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        );

      case 'checkbox':
        return (
          <div className="flex items-center space-x-2">
            <Checkbox id="preview-checkbox" />
            <Label htmlFor="preview-checkbox">{field.label}</Label>
          </div>
        );

      case 'radio':
        return (
          <RadioGroup defaultValue="option1">
            {(field.options || ['Option 1', 'Option 2']).map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={`option${index + 1}`} id={`option${index + 1}`} />
                <Label htmlFor={`option${index + 1}`}>{option}</Label>
              </div>
            ))}
          </RadioGroup>
        );

      case 'dropdown':
        return (
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select an option" />
            </SelectTrigger>
            <SelectContent>
              {(field.options || ['Option 1', 'Option 2']).map((option, index) => (
                <SelectItem key={index} value={`option${index + 1}`}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'number':
        return (
          <Input
            type="number"
            placeholder="Enter number"
            disabled={field.readonly}
          />
        );

      case 'email':
        return (
          <Input
            type="email"
            placeholder="Enter email address"
            disabled={field.readonly}
          />
        );

      case 'phone':
        return (
          <Input
            type="tel"
            placeholder="Enter phone number"
            disabled={field.readonly}
          />
        );

      case 'currency':
        return (
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="number"
              className="pl-10"
              placeholder="0.00"
              disabled={field.readonly}
            />
          </div>
        );

      case 'attachment':
        return (
          <div className="border-2 border-dashed border-gray-300 p-4 rounded text-center">
            <Paperclip className="h-6 w-6 mx-auto mb-2 text-gray-400" />
            <span className="text-sm text-gray-500">Click to attach file</span>
          </div>
        );

      case 'image':
        return (
          <div className="border-2 border-dashed border-gray-300 p-4 rounded text-center">
            <Image className="h-6 w-6 mx-auto mb-2 text-gray-400" />
            <span className="text-sm text-gray-500">Click to upload image</span>
          </div>
        );

      case 'address':
        return (
          <Textarea
            placeholder="Enter address"
            disabled={field.readonly}
            rows={3}
          />
        );

      default:
        return <div className="p-4 border rounded">Unknown field type</div>;
    }
  };

  return (
    <div className="space-y-2">
      <Label>
        {field.label}
        {field.required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      {renderField()}
      {field.readonly && (
        <p className="text-xs text-muted-foreground">Read only field</p>
      )}
    </div>
  );
};

export default AdvancedFieldTypes;