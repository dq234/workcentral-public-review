import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DatePicker } from "@/components/ui/date-picker";
import { useToast } from "@/hooks/use-toast";
import {
  Filter,
  Search,
  X,
  Calendar,
  Users,
  Target,
  BarChart3,
  Zap,
  Save,
  Bookmark,
  RotateCcw
} from 'lucide-react';

export interface FilterCriteria {
  id: string;
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'in' | 'not_in';
  value: any;
  type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect';
}

export interface FilterPreset {
  id: string;
  name: string;
  description: string;
  criteria: FilterCriteria[];
  isDefault?: boolean;
  createdAt: string;
}

interface AdvancedFiltersProps {
  onFiltersChange?: (criteria: FilterCriteria[]) => void;
  onPresetSave?: (preset: Omit<FilterPreset, 'id' | 'createdAt'>) => void;
  onPresetLoad?: (preset: FilterPreset) => void;
}

const FILTER_FIELDS = [
  { value: 'user_id', label: 'User ID', type: 'text' },
  { value: 'event_type', label: 'Event Type', type: 'select', options: ['page_view', 'cta_click', 'conversion', 'form_submit'] },
  { value: 'created_at', label: 'Date Created', type: 'date' },
  { value: 'session_duration', label: 'Session Duration', type: 'number' },
  { value: 'device_type', label: 'Device Type', type: 'select', options: ['desktop', 'mobile', 'tablet'] },
  { value: 'page_path', label: 'Page Path', type: 'text' },
  { value: 'conversion_value', label: 'Conversion Value', type: 'number' },
  { value: 'country', label: 'Country', type: 'text' },
  { value: 'browser', label: 'Browser', type: 'select', options: ['Chrome', 'Firefox', 'Safari', 'Edge'] },
  { value: 'referrer_source', label: 'Referrer Source', type: 'text' },
];

const OPERATORS = [
  { value: 'equals', label: 'Equals', types: ['text', 'select', 'number'] },
  { value: 'contains', label: 'Contains', types: ['text'] },
  { value: 'greater_than', label: 'Greater Than', types: ['number', 'date'] },
  { value: 'less_than', label: 'Less Than', types: ['number', 'date'] },
  { value: 'between', label: 'Between', types: ['number', 'date'] },
  { value: 'in', label: 'In List', types: ['text', 'select'] },
  { value: 'not_in', label: 'Not In List', types: ['text', 'select'] },
];

export const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({
  onFiltersChange,
  onPresetSave,
  onPresetLoad
}) => {
  const [criteria, setCriteria] = useState<FilterCriteria[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [presetName, setPresetName] = useState('');
  const [presetDescription, setPresetDescription] = useState('');
  const [showPresetForm, setShowPresetForm] = useState(false);
  
  const [savedPresets] = useState<FilterPreset[]>([
    {
      id: '1',
      name: 'High Value Users',
      description: 'Users with conversion value > $100',
      criteria: [
        {
          id: '1',
          field: 'conversion_value',
          operator: 'greater_than',
          value: 100,
          type: 'number'
        }
      ],
      isDefault: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'Mobile Users Last Week',
      description: 'Mobile users from the past 7 days',
      criteria: [
        {
          id: '2',
          field: 'device_type',
          operator: 'equals',
          value: 'mobile',
          type: 'select'
        },
        {
          id: '3',
          field: 'created_at',
          operator: 'greater_than',
          value: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          type: 'date'
        }
      ],
      createdAt: new Date().toISOString(),
    }
  ]);

  const { toast } = useToast();

  const addCriteria = useCallback(() => {
    const newCriteria: FilterCriteria = {
      id: `criteria_${Date.now()}`,
      field: 'user_id',
      operator: 'equals',
      value: '',
      type: 'text'
    };
    
    setCriteria(prev => [...prev, newCriteria]);
  }, []);

  const removeCriteria = useCallback((id: string) => {
    setCriteria(prev => prev.filter(c => c.id !== id));
  }, []);

  const updateCriteria = useCallback((id: string, updates: Partial<FilterCriteria>) => {
    setCriteria(prev => prev.map(c => 
      c.id === id ? { ...c, ...updates } : c
    ));
  }, []);

  const clearAllFilters = useCallback(() => {
    setCriteria([]);
    setSearchQuery('');
    onFiltersChange?.([]);
  }, [onFiltersChange]);

  const applyFilters = useCallback(() => {
    const validCriteria = criteria.filter(c => c.value !== '' && c.value !== null);
    onFiltersChange?.(validCriteria);
    
    toast({
      title: "Filters Applied",
      description: `Applied ${validCriteria.length} filter(s) to analytics data.`,
    });
  }, [criteria, onFiltersChange, toast]);

  const savePreset = useCallback(() => {
    if (!presetName.trim()) {
      toast({
        title: "Preset Name Required",
        description: "Please provide a name for your filter preset.",
        variant: "destructive",
      });
      return;
    }

    const preset = {
      name: presetName,
      description: presetDescription,
      criteria: [...criteria],
    };

    onPresetSave?.(preset);
    
    toast({
      title: "Preset Saved",
      description: `Filter preset "${presetName}" has been saved.`,
    });

    setPresetName('');
    setPresetDescription('');
    setShowPresetForm(false);
  }, [presetName, presetDescription, criteria, onPresetSave, toast]);

  const loadPreset = useCallback((preset: FilterPreset) => {
    setCriteria(preset.criteria);
    onFiltersChange?.(preset.criteria);
    
    toast({
      title: "Preset Loaded",
      description: `Loaded filter preset "${preset.name}".`,
    });
  }, [onFiltersChange, toast]);

  const getFieldType = (fieldValue: string) => {
    const field = FILTER_FIELDS.find(f => f.value === fieldValue);
    return field?.type || 'text';
  };

  const getFieldOptions = (fieldValue: string) => {
    const field = FILTER_FIELDS.find(f => f.value === fieldValue);
    return field?.options || [];
  };

  const getAvailableOperators = (fieldType: string) => {
    return OPERATORS.filter(op => op.types.includes(fieldType));
  };

  const renderValueInput = (criteria: FilterCriteria) => {
    const fieldType = getFieldType(criteria.field);
    const fieldOptions = getFieldOptions(criteria.field);

    switch (fieldType) {
      case 'select':
        return (
          <Select
            value={criteria.value}
            onValueChange={(value) => updateCriteria(criteria.id, { value })}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select value..." />
            </SelectTrigger>
            <SelectContent>
              {fieldOptions.map(option => (
                <SelectItem key={option} value={option}>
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
            value={criteria.value}
            onChange={(e) => updateCriteria(criteria.id, { value: Number(e.target.value) })}
            placeholder="Enter number..."
          />
        );
      
      case 'date':
        return (
          <Input
            type="date"
            value={criteria.value}
            onChange={(e) => updateCriteria(criteria.id, { value: e.target.value })}
          />
        );
      
      default:
        return (
          <Input
            value={criteria.value}
            onChange={(e) => updateCriteria(criteria.id, { value: e.target.value })}
            placeholder="Enter value..."
          />
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Quick Search
          </CardTitle>
          <CardDescription>
            Search across all analytics data with natural language queries
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Search for 'mobile users with high engagement' or 'conversion events last week'..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Button variant="outline">
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Filter Presets */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bookmark className="h-5 w-5" />
            Saved Filter Presets
          </CardTitle>
          <CardDescription>
            Quickly apply commonly used filter combinations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {savedPresets.map((preset) => (
              <Badge
                key={preset.id}
                variant={preset.isDefault ? "default" : "secondary"}
                className="cursor-pointer hover:bg-opacity-80 p-2"
                onClick={() => loadPreset(preset)}
              >
                <Target className="h-3 w-3 mr-1" />
                {preset.name}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Advanced Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Advanced Filters
          </CardTitle>
          <CardDescription>
            Build complex filter criteria for precise data analysis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {criteria.map((criterion, index) => (
            <div key={criterion.id} className="flex items-center gap-2 p-4 border rounded-lg">
              {index > 0 && (
                <Badge variant="outline" className="text-xs">
                  AND
                </Badge>
              )}
              
              <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2">
                {/* Field Selection */}
                <Select
                  value={criterion.field}
                  onValueChange={(value) => {
                    const fieldType = getFieldType(value) as 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect';
                    updateCriteria(criterion.id, { 
                      field: value, 
                      type: fieldType,
                      operator: 'equals',
                      value: ''
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FILTER_FIELDS.map(field => (
                      <SelectItem key={field.value} value={field.value}>
                        {field.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Operator Selection */}
                <Select
                  value={criterion.operator}
                  onValueChange={(value: any) => updateCriteria(criterion.id, { operator: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {getAvailableOperators(criterion.type).map(operator => (
                      <SelectItem key={operator.value} value={operator.value}>
                        {operator.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Value Input */}
                <div className="md:col-span-2">
                  {renderValueInput(criterion)}
                </div>
              </div>

              <Button
                variant="outline"
                size="icon"
                onClick={() => removeCriteria(criterion.id)}
                className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}

          <div className="flex gap-2">
            <Button variant="outline" onClick={addCriteria}>
              <Filter className="h-4 w-4 mr-2" />
              Add Filter
            </Button>
            
            {criteria.length > 0 && (
              <>
                <Button onClick={applyFilters}>
                  <Zap className="h-4 w-4 mr-2" />
                  Apply Filters
                </Button>
                
                <Button variant="outline" onClick={clearAllFilters}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Clear All
                </Button>
                
                <Button variant="outline" onClick={() => setShowPresetForm(!showPresetForm)}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Preset
                </Button>
              </>
            )}
          </div>

          {/* Save Preset Form */}
          {showPresetForm && (
            <Card className="mt-4">
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="preset-name">Preset Name</Label>
                  <Input
                    id="preset-name"
                    value={presetName}
                    onChange={(e) => setPresetName(e.target.value)}
                    placeholder="Enter preset name..."
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="preset-description">Description (optional)</Label>
                  <Input
                    id="preset-description"
                    value={presetDescription}
                    onChange={(e) => setPresetDescription(e.target.value)}
                    placeholder="Enter preset description..."
                  />
                </div>

                <div className="flex gap-2">
                  <Button onClick={savePreset}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Preset
                  </Button>
                  <Button variant="outline" onClick={() => setShowPresetForm(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Applied Filters Summary */}
          {criteria.length > 0 && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Filter className="h-4 w-4" />
                <span className="font-medium">Active Filters ({criteria.length})</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {criteria.map((criterion) => {
                  const field = FILTER_FIELDS.find(f => f.value === criterion.field);
                  const operator = OPERATORS.find(o => o.value === criterion.operator);
                  
                  return (
                    <Badge key={criterion.id} variant="secondary" className="text-xs">
                      {field?.label} {operator?.label.toLowerCase()} {criterion.value}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};