import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Filter, X, Plus, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FilterCondition {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface CustomFilterDialogProps {
  children: React.ReactNode;
  onFiltersApply?: (filters: FilterCondition[]) => void;
}

export const CustomFilterDialog: React.FC<CustomFilterDialogProps> = ({ children, onFiltersApply }) => {
  const [open, setOpen] = useState(false);
  const [filterName, setFilterName] = useState('');
  const [conditions, setConditions] = useState<FilterCondition[]>([]);
  const [saveAsPreset, setSaveAsPreset] = useState(false);
  const { toast } = useToast();

  const availableFields = [
    'User ID', 'Email', 'Department', 'Role', 'Registration Date',
    'Last Active', 'Page Views', 'Session Duration', 'Device Type',
    'Browser', 'Location', 'Traffic Source', 'Feature Usage'
  ];

  const operators = [
    { value: 'equals', label: 'Equals' },
    { value: 'contains', label: 'Contains' },
    { value: 'starts_with', label: 'Starts with' },
    { value: 'greater_than', label: 'Greater than' },
    { value: 'less_than', label: 'Less than' },
    { value: 'between', label: 'Between' },
    { value: 'in_last', label: 'In last (days)' }
  ];

  const addCondition = () => {
    const newCondition: FilterCondition = {
      id: `condition_${Date.now()}`,
      field: '',
      operator: 'equals',
      value: ''
    };
    setConditions([...conditions, newCondition]);
  };

  const removeCondition = (id: string) => {
    setConditions(conditions.filter(c => c.id !== id));
  };

  const updateCondition = (id: string, field: keyof FilterCondition, value: string) => {
    setConditions(conditions.map(c => 
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  const handleApplyFilters = () => {
    const validConditions = conditions.filter(c => c.field && c.value);
    
    if (validConditions.length === 0) {
      toast({
        title: "No Filters",
        description: "Please add at least one filter condition.",
        variant: "destructive"
      });
      return;
    }

    if (saveAsPreset && !filterName.trim()) {
      toast({
        title: "Filter Name Required",
        description: "Please provide a name to save this filter preset.",
        variant: "destructive"
      });
      return;
    }

    // Apply filters
    onFiltersApply?.(validConditions);
    
    toast({
      title: "Filters Applied",
      description: `Applied ${validConditions.length} filter condition(s)${saveAsPreset ? ` and saved as "${filterName}"` : ''}.`,
    });

    setOpen(false);
  };

  const clearAllFilters = () => {
    setConditions([]);
    setFilterName('');
    setSaveAsPreset(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Custom Analytics Filter
          </DialogTitle>
          <DialogDescription>
            Create advanced filters to analyze specific data segments and user behaviors.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
          {/* Filter Conditions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-medium">Filter Conditions</Label>
              <Button onClick={addCondition} size="sm" variant="outline" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Condition
              </Button>
            </div>
            
            {conditions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Filter className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No filter conditions added yet.</p>
                <p className="text-sm">Click "Add Condition" to get started.</p>
              </div>
            )}
            
            {conditions.map((condition, index) => (
              <div key={condition.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">Condition {index + 1}</Badge>
                  <Button 
                    onClick={() => removeCondition(condition.id)}
                    size="sm" 
                    variant="ghost"
                    className="h-6 w-6 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-sm">Field</Label>
                    <Select 
                      value={condition.field} 
                      onValueChange={(value) => updateCondition(condition.id, 'field', value)}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Select field" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableFields.map(field => (
                          <SelectItem key={field} value={field}>{field}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label className="text-sm">Operator</Label>
                    <Select 
                      value={condition.operator} 
                      onValueChange={(value) => updateCondition(condition.id, 'operator', value)}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {operators.map(op => (
                          <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label className="text-sm">Value</Label>
                    <Input
                      placeholder="Enter value"
                      value={condition.value}
                      onChange={(e) => updateCondition(condition.id, 'value', e.target.value)}
                      className="h-9"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Save as Preset */}
          {conditions.length > 0 && (
            <div className="space-y-3 border-t pt-4">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="saveAsPreset" 
                  checked={saveAsPreset}
                  onCheckedChange={(checked) => setSaveAsPreset(checked === true)}
                />
                <Label htmlFor="saveAsPreset">Save as filter preset</Label>
              </div>
              
              {saveAsPreset && (
                <div>
                  <Label htmlFor="filterName" className="text-sm">Preset Name</Label>
                  <Input
                    id="filterName"
                    placeholder="e.g., Active Power Users"
                    value={filterName}
                    onChange={(e) => setFilterName(e.target.value)}
                  />
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="flex justify-between">
          <Button variant="outline" onClick={clearAllFilters}>
            Clear All
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleApplyFilters} className="flex items-center gap-2">
              <Save className="h-4 w-4" />
              Apply Filters
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};