import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { FlaskConical, Plus, Edit, Trash2, Play, Pause, BarChart3 } from 'lucide-react';

interface ABTest {
  id: string;
  test_name: string;
  variant_name: string;
  page_title?: string;
  page_subtitle?: string;
  cta_text?: string;
  form_fields?: any;
  email_templates?: any;
  traffic_allocation: number;
  is_active: boolean;
  impressions: number;
  conversions: number;
  conversion_rate: number;
  created_at: string;
  updated_at: string;
}

const ABTestManager: React.FC = () => {
  const [tests, setTests] = useState<ABTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTest, setSelectedTest] = useState<ABTest | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  useEffect(() => {
    fetchABTests();
  }, []);

  const fetchABTests = async () => {
    try {
      const { data, error } = await supabase
        .from('ab_test_variants')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTests(data || []);
    } catch (error) {
      console.error('Error fetching A/B tests:', error);
      toast.error('Failed to load A/B tests');
    } finally {
      setLoading(false);
    }
  };

  const createTest = async (testData: any) => {
    try {
      const { data, error } = await supabase
        .from('ab_test_variants')
        .insert([testData])
        .select();

      if (error) throw error;
      
      toast.success('A/B test created successfully');
      fetchABTests();
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('Error creating A/B test:', error);
      toast.error('Failed to create A/B test');
    }
  };

  const updateTest = async (id: string, updates: Partial<ABTest>) => {
    try {
      const { error } = await supabase
        .from('ab_test_variants')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      
      toast.success('A/B test updated successfully');
      fetchABTests();
      setIsEditDialogOpen(false);
    } catch (error) {
      console.error('Error updating A/B test:', error);
      toast.error('Failed to update A/B test');
    }
  };

  const toggleTest = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('ab_test_variants')
        .update({ is_active: isActive })
        .eq('id', id);

      if (error) throw error;
      
      toast.success(`A/B test ${isActive ? 'activated' : 'paused'}`);
      fetchABTests();
    } catch (error) {
      console.error('Error toggling A/B test:', error);
      toast.error('Failed to update A/B test status');
    }
  };

  const deleteTest = async (id: string) => {
    try {
      const { error } = await supabase
        .from('ab_test_variants')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast.success('A/B test deleted successfully');
      fetchABTests();
    } catch (error) {
      console.error('Error deleting A/B test:', error);
      toast.error('Failed to delete A/B test');
    }
  };

  const TestFormDialog = ({ 
    isOpen, 
    onClose, 
    onSubmit, 
    initialData = null 
  }: {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: any) => void;
    initialData?: ABTest | null;
  }) => {
    const [formData, setFormData] = useState({
      test_name: initialData?.test_name || '',
      variant_name: initialData?.variant_name || '',
      page_title: initialData?.page_title || '',
      page_subtitle: initialData?.page_subtitle || '',
      cta_text: initialData?.cta_text || '',
      traffic_allocation: initialData?.traffic_allocation || 50,
      is_active: initialData?.is_active || false
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {initialData ? 'Edit A/B Test' : 'Create New A/B Test'}
            </DialogTitle>
            <DialogDescription>
              Configure your A/B test variants to optimize conversion rates
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="test_name">Test Name</Label>
                <Input
                  id="test_name"
                  value={formData.test_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, test_name: e.target.value }))}
                  placeholder="Homepage Hero Test"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="variant_name">Variant Name</Label>
                <Input
                  id="variant_name"
                  value={formData.variant_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, variant_name: e.target.value }))}
                  placeholder="Variant A"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="page_title">Page Title</Label>
              <Input
                id="page_title"
                value={formData.page_title}
                onChange={(e) => setFormData(prev => ({ ...prev, page_title: e.target.value }))}
                placeholder="Transform Your Recruitment Process"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="page_subtitle">Page Subtitle</Label>
              <Textarea
                id="page_subtitle"
                value={formData.page_subtitle}
                onChange={(e) => setFormData(prev => ({ ...prev, page_subtitle: e.target.value }))}
                placeholder="Discover how our expert recruiters can help you find top talent faster"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cta_text">Call-to-Action Text</Label>
              <Input
                id="cta_text"
                value={formData.cta_text}
                onChange={(e) => setFormData(prev => ({ ...prev, cta_text: e.target.value }))}
                placeholder="Start Your Free Assessment"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="traffic_allocation">Traffic Allocation (%)</Label>
              <Input
                id="traffic_allocation"
                type="number"
                min="0"
                max="100"
                value={formData.traffic_allocation}
                onChange={(e) => setFormData(prev => ({ ...prev, traffic_allocation: parseInt(e.target.value) }))}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
              />
              <Label htmlFor="is_active">Activate test immediately</Label>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">
                {initialData ? 'Update Test' : 'Create Test'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    );
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">A/B Test Manager</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-32 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <FlaskConical className="h-8 w-8" />
            A/B Test Manager
          </h1>
          <p className="text-muted-foreground mt-1">
            Create and manage A/B tests to optimize your conversion rates
          </p>
        </div>
        
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Test
        </Button>
      </div>

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">Active Tests</TabsTrigger>
          <TabsTrigger value="paused">Paused Tests</TabsTrigger>
          <TabsTrigger value="all">All Tests</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.filter(test => test.is_active).map((test) => (
              <TestCard
                key={test.id}
                test={test}
                onEdit={() => {
                  setSelectedTest(test);
                  setIsEditDialogOpen(true);
                }}
                onToggle={(isActive) => toggleTest(test.id, isActive)}
                onDelete={() => deleteTest(test.id)}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="paused" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.filter(test => !test.is_active).map((test) => (
              <TestCard
                key={test.id}
                test={test}
                onEdit={() => {
                  setSelectedTest(test);
                  setIsEditDialogOpen(true);
                }}
                onToggle={(isActive) => toggleTest(test.id, isActive)}
                onDelete={() => deleteTest(test.id)}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.map((test) => (
              <TestCard
                key={test.id}
                test={test}
                onEdit={() => {
                  setSelectedTest(test);
                  setIsEditDialogOpen(true);
                }}
                onToggle={(isActive) => toggleTest(test.id, isActive)}
                onDelete={() => deleteTest(test.id)}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <TestFormDialog
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
        onSubmit={createTest}
      />

      <TestFormDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSubmit={(data) => updateTest(selectedTest!.id, data)}
        initialData={selectedTest}
      />
    </div>
  );
};

const TestCard: React.FC<{
  test: ABTest;
  onEdit: () => void;
  onToggle: (isActive: boolean) => void;
  onDelete: () => void;
}> = ({ test, onEdit, onToggle, onDelete }) => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{test.test_name}</CardTitle>
          <Badge variant={test.is_active ? "default" : "secondary"}>
            {test.is_active ? "Active" : "Paused"}
          </Badge>
        </div>
        <CardDescription>{test.variant_name}</CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Impressions</p>
            <p className="font-semibold">{test.impressions.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Conversions</p>
            <p className="font-semibold">{test.conversions.toLocaleString()}</p>
          </div>
        </div>
        
        <div>
          <p className="text-muted-foreground text-sm">Conversion Rate</p>
          <p className="text-2xl font-bold">{test.conversion_rate.toFixed(2)}%</p>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex space-x-2">
            <Button size="sm" variant="outline" onClick={onEdit}>
              <Edit className="h-3 w-3" />
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => onToggle(!test.is_active)}
            >
              {test.is_active ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            </Button>
          </div>
          
          <Button size="sm" variant="destructive" onClick={onDelete}>
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ABTestManager;