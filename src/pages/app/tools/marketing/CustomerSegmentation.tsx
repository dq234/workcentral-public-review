import React, { useState, useEffect } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Users, Filter, Save, Eye } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface SegmentCriteria {
  id: string;
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than' | 'in' | 'not_in';
  value: string;
  type: 'string' | 'number' | 'date' | 'boolean';
}

interface CustomerSegment {
  id?: string;
  name: string;
  description: string;
  criteria: SegmentCriteria[];
  isDynamic: boolean;
  memberCount: number;
}

const CustomerSegmentation: React.FC = () => {
  const { user } = useAuth();
  const [segments, setSegments] = useState<CustomerSegment[]>([]);
  const [currentSegment, setCurrentSegment] = useState<CustomerSegment>({
    name: '',
    description: '',
    criteria: [],
    isDynamic: true,
    memberCount: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const segmentFields = [
    { value: 'email', label: 'Email', type: 'string' },
    { value: 'first_name', label: 'First Name', type: 'string' },
    { value: 'last_name', label: 'Last Name', type: 'string' },
    { value: 'created_at', label: 'Sign Up Date', type: 'date' },
    { value: 'last_login', label: 'Last Login', type: 'date' },
    { value: 'workspace_role', label: 'Workspace Role', type: 'string' },
    { value: 'total_bookings', label: 'Total Bookings', type: 'number' },
    { value: 'total_spent', label: 'Total Spent', type: 'number' },
    { value: 'subscription_status', label: 'Subscription Status', type: 'string' },
    { value: 'location', label: 'Location', type: 'string' },
  ];

  const operators = {
    string: [
      { value: 'equals', label: 'Equals' },
      { value: 'not_equals', label: 'Not Equals' },
      { value: 'contains', label: 'Contains' },
      { value: 'in', label: 'In List' },
      { value: 'not_in', label: 'Not In List' }
    ],
    number: [
      { value: 'equals', label: 'Equals' },
      { value: 'not_equals', label: 'Not Equals' },
      { value: 'greater_than', label: 'Greater Than' },
      { value: 'less_than', label: 'Less Than' }
    ],
    date: [
      { value: 'equals', label: 'On Date' },
      { value: 'greater_than', label: 'After Date' },
      { value: 'less_than', label: 'Before Date' }
    ],
    boolean: [
      { value: 'equals', label: 'Equals' }
    ]
  };

  useEffect(() => {
    fetchSegments();
  }, []);

  const fetchSegments = async () => {
    if (!user) return;

    try {
      const { data: segmentsData, error } = await supabase
        .from('customer_segments')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedSegments = segmentsData.map(segment => ({
        id: segment.id,
        name: segment.name,
        description: segment.description || '',
        criteria: Array.isArray(segment.criteria) ? segment.criteria as unknown as SegmentCriteria[] : [],
        isDynamic: true, // Default value since column doesn't exist
        memberCount: 0 // Default value since column doesn't exist
      }));

      setSegments(formattedSegments);
    } catch (error) {
      console.error('Error fetching segments:', error);
      toast.error('Failed to load segments');
    }
  };

  const addCriteria = () => {
    const newCriteria: SegmentCriteria = {
      id: `c_${Date.now()}`,
      field: 'email',
      operator: 'equals',
      value: '',
      type: 'string'
    };

    setCurrentSegment(prev => ({
      ...prev,
      criteria: [...prev.criteria, newCriteria]
    }));
  };

  const updateCriteria = (criteriaId: string, updates: Partial<SegmentCriteria>) => {
    setCurrentSegment(prev => ({
      ...prev,
      criteria: prev.criteria.map(c => 
        c.id === criteriaId ? { ...c, ...updates } : c
      )
    }));
  };

  const deleteCriteria = (criteriaId: string) => {
    setCurrentSegment(prev => ({
      ...prev,
      criteria: prev.criteria.filter(c => c.id !== criteriaId)
    }));
  };

  const saveSegment = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const segmentData = {
        name: currentSegment.name,
        description: currentSegment.description,
        criteria: currentSegment.criteria as any // Type assertion for JSONB
      };

      if (currentSegment.id) {
        const { error } = await supabase
          .from('customer_segments')
          .update(segmentData)
          .eq('id', currentSegment.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('customer_segments')
          .insert(segmentData);

        if (error) throw error;
      }

      toast.success('Segment saved successfully!');
      setCurrentSegment({
        name: '',
        description: '',
        criteria: [],
        isDynamic: true,
        memberCount: 0
      });
      setIsEditing(false);
      fetchSegments();
    } catch (error) {
      console.error('Error saving segment:', error);
      toast.error('Failed to save segment');
    } finally {
      setIsLoading(false);
    }
  };

  const editSegment = (segment: CustomerSegment) => {
    setCurrentSegment(segment);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setCurrentSegment({
      name: '',
      description: '',
      criteria: [],
      isDynamic: true,
      memberCount: 0
    });
    setIsEditing(false);
  };

  const deleteSegment = async (segmentId: string) => {
    try {
      const { error } = await supabase
        .from('customer_segments')
        .delete()
        .eq('id', segmentId);

      if (error) throw error;

      toast.success('Segment deleted successfully!');
      fetchSegments();
    } catch (error) {
      console.error('Error deleting segment:', error);
      toast.error('Failed to delete segment');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Customer Segmentation
          </CardTitle>
          <CardDescription>
            Create and manage customer segments for targeted marketing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="segment-name">Segment Name</Label>
              <Input
                id="segment-name"
                placeholder="Enter segment name"
                value={currentSegment.name}
                onChange={(e) => setCurrentSegment(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is-dynamic"
                checked={currentSegment.isDynamic}
                onChange={(e) => setCurrentSegment(prev => ({ ...prev, isDynamic: e.target.checked }))}
              />
              <Label htmlFor="is-dynamic">Dynamic Segment</Label>
            </div>
          </div>

          <div>
            <Label htmlFor="segment-description">Description</Label>
            <Textarea
              id="segment-description"
              placeholder="Enter segment description"
              value={currentSegment.description}
              onChange={(e) => setCurrentSegment(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <div className="space-y-3">
            <Label>Segment Criteria</Label>
            {currentSegment.criteria.map((criteria, index) => (
              <div key={criteria.id} className="flex items-center gap-2 p-3 border rounded-lg">
                <Badge variant="outline">Rule {index + 1}</Badge>
                
                <Select
                  value={criteria.field}
                  onValueChange={(value) => {
                    const field = segmentFields.find(f => f.value === value);
                    updateCriteria(criteria.id, { 
                      field: value, 
                      type: field?.type as any,
                      operator: 'equals'
                    });
                  }}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {segmentFields.map(field => (
                      <SelectItem key={field.value} value={field.value}>
                        {field.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={criteria.operator}
                  onValueChange={(value: any) => updateCriteria(criteria.id, { operator: value })}
                >
                  <SelectTrigger className="w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {operators[criteria.type]?.map(op => (
                      <SelectItem key={op.value} value={op.value}>
                        {op.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Input
                  placeholder="Value"
                  value={criteria.value}
                  onChange={(e) => updateCriteria(criteria.id, { value: e.target.value })}
                />

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteCriteria(criteria.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <Button onClick={addCriteria} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Add Criteria
            </Button>
          </div>

          <div className="flex gap-2">
            <Button onClick={saveSegment} disabled={isLoading}>
              <Save className="h-4 w-4 mr-2" />
              {isEditing ? 'Update Segment' : 'Save Segment'}
            </Button>
            {isEditing && (
              <Button onClick={cancelEdit} variant="outline">
                Cancel
              </Button>
            )}
            <Button variant="outline">
              <Eye className="h-4 w-4 mr-2" />
              Preview Members
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Segments</CardTitle>
          <CardDescription>
            Manage your customer segments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {segments.map((segment) => (
              <div key={segment.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{segment.name}</h3>
                    <Badge variant={segment.isDynamic ? 'default' : 'secondary'}>
                      {segment.isDynamic ? 'Dynamic' : 'Static'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{segment.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {segment.memberCount} members • {segment.criteria.length} criteria
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => editSegment(segment)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => segment.id && deleteSegment(segment.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {segments.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No segments created yet</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerSegmentation;