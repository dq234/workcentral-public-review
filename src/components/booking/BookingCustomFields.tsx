import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BookingFormField } from '@/hooks/useBookingFormFields';
import { ClipboardList } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface BookingCustomFieldsProps {
  fields: BookingFormField[];
  values: Record<string, any>;
  onChange: (values: Record<string, any>) => void;
  errors?: Record<string, string>;
}

export const BookingCustomFields: React.FC<BookingCustomFieldsProps> = ({
  fields,
  values,
  onChange,
  errors = {},
}) => {
  const { t } = useTranslation();

  if (fields.length === 0) return null;

  const handleChange = (key: string, value: any) => {
    onChange({ ...values, [key]: value });
  };

  const renderField = (field: BookingFormField) => {
    const error = errors[field.field_key];
    const commonProps = { id: field.field_key };

    switch (field.field_type) {
      case 'textarea':
        return (
          <Textarea
            {...commonProps}
            value={values[field.field_key] || ''}
            onChange={(e) => handleChange(field.field_key, e.target.value)}
            placeholder={field.label}
            className={error ? 'border-destructive' : ''}
          />
        );
      case 'select':
        return (
          <Select
            value={values[field.field_key] || ''}
            onValueChange={(v) => handleChange(field.field_key, v)}
          >
            <SelectTrigger className={error ? 'border-destructive' : ''}>
              <SelectValue placeholder={`${t('booking.select_date').split(' ')[0]} ${field.label}`} />
            </SelectTrigger>
            <SelectContent>
              {(field.options || []).map((opt) => (
                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case 'checkbox':
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              id={field.field_key}
              checked={!!values[field.field_key]}
              onCheckedChange={(checked) => handleChange(field.field_key, checked)}
            />
            <Label htmlFor={field.field_key} className="text-sm">{field.label}</Label>
          </div>
        );
      case 'number':
        return (
          <Input {...commonProps} type="number" value={values[field.field_key] || ''} onChange={(e) => handleChange(field.field_key, e.target.value)} placeholder={field.label} className={error ? 'border-destructive' : ''} />
        );
      case 'date':
        return (
          <Input {...commonProps} type="date" value={values[field.field_key] || ''} onChange={(e) => handleChange(field.field_key, e.target.value)} className={error ? 'border-destructive' : ''} />
        );
      case 'phone':
      case 'email':
        return (
          <Input {...commonProps} type={field.field_type === 'email' ? 'email' : 'tel'} value={values[field.field_key] || ''} onChange={(e) => handleChange(field.field_key, e.target.value)} placeholder={field.label} className={error ? 'border-destructive' : ''} />
        );
      default:
        return (
          <Input {...commonProps} type="text" value={values[field.field_key] || ''} onChange={(e) => handleChange(field.field_key, e.target.value)} placeholder={field.label} className={error ? 'border-destructive' : ''} />
        );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <ClipboardList className="h-5 w-5 text-primary" />
          {t('booking.additional_info')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {fields.map((field) => (
          <div key={field.id} className="space-y-1.5">
            {field.field_type !== 'checkbox' && (
              <Label htmlFor={field.field_key}>
                {field.label}
                {field.required && <span className="text-destructive ml-1">*</span>}
              </Label>
            )}
            {renderField(field)}
            {errors[field.field_key] && (
              <p className="text-xs text-destructive">{errors[field.field_key]}</p>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export const validateCustomFields = (
  fields: BookingFormField[],
  values: Record<string, any>
): Record<string, string> => {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    if (field.required) {
      const val = values[field.field_key];
      if (val === undefined || val === null || val === '' || val === false) {
        errors[field.field_key] = `${field.label} is required`;
      }
    }
  }
  return errors;
};