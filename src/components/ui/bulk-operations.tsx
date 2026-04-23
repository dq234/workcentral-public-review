import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Copy, Download, Upload, Edit3, Trash2, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BulkOperationsProps<T> {
  items: T[];
  selectedItems: number[];
  onSelectionChange: (indices: number[]) => void;
  onBulkUpdate: (field: keyof T, value: any, indices: number[]) => void;
  onBulkCopy: (indices: number[]) => void;
  onBulkDelete: (indices: number[]) => void;
  onTemplateApply: (template: Partial<T>, indices: number[]) => void;
  itemDisplayName: (item: T, index: number) => string;
  bulkFields: Array<{
    key: keyof T;
    label: string;
    type: 'select' | 'input';
    options?: { value: string; label: string }[];
  }>;
  templates?: Array<{
    name: string;
    data: Partial<T>;
  }>;
  className?: string;
}

export function BulkOperations<T>({
  items,
  selectedItems,
  onSelectionChange,
  onBulkUpdate,
  onBulkCopy,
  onBulkDelete,
  onTemplateApply,
  itemDisplayName,
  bulkFields,
  templates = [],
  className
}: BulkOperationsProps<T>) {
  const [bulkUpdateField, setBulkUpdateField] = useState<keyof T | ''>('');
  const [bulkUpdateValue, setBulkUpdateValue] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');

  const isAllSelected = selectedItems.length === items.length && items.length > 0;
  const isPartiallySelected = selectedItems.length > 0 && selectedItems.length < items.length;

  const handleSelectAll = () => {
    if (isAllSelected) {
      onSelectionChange([]);
    } else {
      onSelectionChange(items.map((_, index) => index));
    }
  };

  const handleItemSelection = (index: number, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedItems, index]);
    } else {
      onSelectionChange(selectedItems.filter(i => i !== index));
    }
  };

  const handleBulkUpdate = () => {
    if (bulkUpdateField && bulkUpdateValue && selectedItems.length > 0) {
      onBulkUpdate(bulkUpdateField, bulkUpdateValue, selectedItems);
      setBulkUpdateField('');
      setBulkUpdateValue('');
    }
  };

  const handleTemplateApply = () => {
    const template = templates.find(t => t.name === selectedTemplate);
    if (template && selectedItems.length > 0) {
      onTemplateApply(template.data, selectedItems);
      setSelectedTemplate('');
    }
  };

  const currentField = bulkFields.find(f => f.key === bulkUpdateField);

  return (
    <Card className={cn("", className)}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Edit3 className="h-5 w-5" />
            Bulk Operations
          </span>
          <Badge variant="secondary">
            {selectedItems.length} of {items.length} selected
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Selection Controls */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={isAllSelected}
              ref={(ref) => {
                if (ref && 'indeterminate' in ref) {
                  (ref as any).indeterminate = isPartiallySelected;
                }
              }}
              onCheckedChange={handleSelectAll}
              id="select-all"
            />
            <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
              Select All Items
            </label>
          </div>

          {/* Individual Item Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-32 overflow-y-auto">
            {items.map((item, index) => (
              <div key={index} className="flex items-center gap-2 p-2 border rounded">
                <Checkbox
                  checked={selectedItems.includes(index)}
                  onCheckedChange={(checked) => handleItemSelection(index, checked as boolean)}
                  id={`item-${index}`}
                />
                <label htmlFor={`item-${index}`} className="text-xs cursor-pointer truncate flex-1">
                  {itemDisplayName(item, index)}
                </label>
              </div>
            ))}
          </div>
        </div>

        {selectedItems.length > 0 && (
          <>
            {/* Bulk Update */}
            <div className="space-y-3 p-3 border rounded-lg bg-muted/30">
              <h4 className="text-sm font-medium">Bulk Update Fields</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <Select value={String(bulkUpdateField)} onValueChange={(value) => setBulkUpdateField(value as keyof T)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select field to update" />
                  </SelectTrigger>
                  <SelectContent>
                    {bulkFields.map(field => (
                      <SelectItem key={String(field.key)} value={String(field.key)}>
                        {field.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {currentField && (
                  <>
                    {currentField.type === 'select' ? (
                      <Select value={bulkUpdateValue} onValueChange={setBulkUpdateValue}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select value" />
                        </SelectTrigger>
                        <SelectContent>
                          {currentField.options?.map(option => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <input
                        type="text"
                        value={bulkUpdateValue}
                        onChange={(e) => setBulkUpdateValue(e.target.value)}
                        placeholder="Enter value"
                        className="px-3 py-2 border border-input bg-background rounded-md text-sm"
                      />
                    )}
                  </>
                )}

                <Button 
                  onClick={handleBulkUpdate}
                  disabled={!bulkUpdateField || !bulkUpdateValue}
                  className="w-full"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Apply to {selectedItems.length} items
                </Button>
              </div>
            </div>

            {/* Templates */}
            {templates.length > 0 && (
              <div className="space-y-3 p-3 border rounded-lg bg-muted/30">
                <h4 className="text-sm font-medium">Apply Template</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select template" />
                    </SelectTrigger>
                    <SelectContent>
                      {templates.map(template => (
                        <SelectItem key={template.name} value={template.name}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button 
                    onClick={handleTemplateApply}
                    disabled={!selectedTemplate}
                    variant="outline"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Apply Template
                  </Button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => onBulkCopy(selectedItems)}
                variant="outline"
                size="sm"
              >
                <Copy className="h-4 w-4 mr-2" />
                Duplicate {selectedItems.length} items
              </Button>
              
              <Button
                onClick={() => onBulkDelete(selectedItems)}
                variant="destructive"
                size="sm"
                disabled={selectedItems.length === items.length}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete {selectedItems.length} items
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}