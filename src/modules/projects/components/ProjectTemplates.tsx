import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Share2, 
  Plus, 
  Copy,
  Star,
  Clock,
  Users,
  Target,
  Settings,
  Trash2,
  Eye
} from 'lucide-react';

interface ProjectTemplate {
  id?: string;
  name: string;
  description: string;
  template_data: any;
  category: string;
  is_public: boolean;
  created_by: string | null;
  workspace_id?: string | null;
  usage_count?: number;
  created_at?: string;
  updated_at?: string;
}

const ProjectTemplates: React.FC = () => {
  const [templates, setTemplates] = useState<ProjectTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateTemplate, setShowCreateTemplate] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    category: 'general',
    is_public: false,
    template_data: {
      phases: [],
      milestones: [],
      tasks: [],
      resources: []
    }
  });
  
  const { toast } = useToast();

  const categories = [
    { value: 'all', label: 'All Templates' },
    { value: 'software', label: 'Software Development' },
    { value: 'marketing', label: 'Marketing Campaign' },
    { value: 'construction', label: 'Construction' },
    { value: 'research', label: 'Research Project' },
    { value: 'event', label: 'Event Planning' },
    { value: 'general', label: 'General' }
  ];

  const defaultTemplates = [
    {
      name: 'Software Development Project',
      description: 'Complete software development lifecycle with sprints, testing, and deployment phases',
      category: 'software',
      template_data: {
        phases: ['Planning', 'Design', 'Development', 'Testing', 'Deployment', 'Maintenance'],
        milestones: ['Requirements Finalized', 'Design Approved', 'MVP Ready', 'Testing Complete', 'Launch'],
        tasks: ['Create user stories', 'Design mockups', 'Set up development environment', 'Write code', 'Unit testing'],
        resources: ['Development Team', 'QA Engineer', 'Product Manager', 'DevOps Engineer']
      }
    },
    {
      name: 'Marketing Campaign',
      description: 'End-to-end marketing campaign from strategy to execution and analysis',
      category: 'marketing',
      template_data: {
        phases: ['Strategy', 'Creative Development', 'Production', 'Launch', 'Optimization', 'Analysis'],
        milestones: ['Strategy Approved', 'Creative Assets Ready', 'Campaign Live', 'Mid-campaign Review', 'Final Results'],
        tasks: ['Market research', 'Create buyer personas', 'Develop creative brief', 'Design assets', 'Launch campaign'],
        resources: ['Marketing Manager', 'Graphic Designer', 'Content Writer', 'Data Analyst']
      }
    },
    {
      name: 'Event Planning',
      description: 'Comprehensive event planning from concept to execution',
      category: 'event',
      template_data: {
        phases: ['Concept', 'Planning', 'Promotion', 'Execution', 'Follow-up'],
        milestones: ['Venue Booked', 'Speakers Confirmed', 'Marketing Live', 'Event Day', 'Post-event Survey'],
        tasks: ['Define event goals', 'Book venue', 'Create event timeline', 'Coordinate catering', 'Send invitations'],
        resources: ['Event Coordinator', 'Venue Manager', 'Marketing Team', 'Catering Service']
      }
    }
  ];

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      // Use default templates for now
      setTemplates(defaultTemplates.map((template, index) => ({
        ...template,
        id: `template-${index}`,
        created_by: null,
        workspace_id: null,
        usage_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_public: false,
      })));
    } catch (error) {
      console.error('Error fetching templates:', error);
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  };

  const createTemplate = async () => {
    try {
      const newTemplateRecord: ProjectTemplate = {
        ...newTemplate,
        id: crypto.randomUUID(),
        created_by: (await supabase.auth.getUser()).data.user?.id || null,
        usage_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setTemplates(prev => [newTemplateRecord, ...prev]);
      setShowCreateTemplate(false);
      setNewTemplate({
        name: '',
        description: '',
        category: 'general',
        is_public: false,
        template_data: {
          phases: [],
          milestones: [],
          tasks: [],
          resources: []
        }
      });

      toast({
        title: "Success",
        description: "Template created successfully",
      });
    } catch (error) {
      console.error('Error creating template:', error);
      toast({
        title: "Error",
        description: "Failed to create template",
        variant: "destructive"
      });
    }
  };

  const useTemplate = async (template: ProjectTemplate) => {
    try {
      // Mock implementation - update usage count locally
      if (template.id) {
        setTemplates(prev => prev.map(t => 
          t.id === template.id 
            ? { ...t, usage_count: (t.usage_count || 0) + 1 }
            : t
        ));
      }

      toast({
        title: "Template Applied",
        description: `Using "${template.name}" template for new project`,
      });
    } catch (error) {
      console.error('Error using template:', error);
      toast({
        title: "Error",
        description: "Failed to apply template",
        variant: "destructive"
      });
    }
  };

  const filteredTemplates = templates.filter(template => {
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Share2 className="h-5 w-5 mr-2" />
            Project Templates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading templates...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center">
                <Share2 className="h-5 w-5 mr-2" />
                Project Templates
              </CardTitle>
              <CardDescription>
                Pre-built templates to jumpstart your projects
              </CardDescription>
            </div>
            <Dialog open={showCreateTemplate} onOpenChange={setShowCreateTemplate}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create Project Template</DialogTitle>
                  <DialogDescription>
                    Create a reusable template for similar projects
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Input
                        placeholder="Template name"
                        value={newTemplate.name}
                        onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <div>
                      <select
                        className="w-full px-3 py-2 border border-border rounded-md"
                        value={newTemplate.category}
                        onChange={(e) => setNewTemplate(prev => ({ ...prev, category: e.target.value }))}
                      >
                        {categories.slice(1).map(cat => (
                          <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <Textarea
                    placeholder="Template description"
                    value={newTemplate.description}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateTemplate(false)}>
                      Cancel
                    </Button>
                    <Button onClick={createTemplate} disabled={!newTemplate.name}>
                      Create Template
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex items-center gap-4">
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-md"
              />
              <select
                className="px-3 py-2 border border-border rounded-md"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            {/* Templates Grid */}
            {filteredTemplates.length === 0 ? (
              <div className="text-center py-8">
                <Share2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No templates found</h3>
                <p className="text-muted-foreground">Create your first template to get started.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTemplates.map((template) => (
                  <Card key={template.id || template.name} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                          <CardDescription className="mt-1">
                            {template.description}
                          </CardDescription>
                        </div>
                        <Badge variant="outline">{template.category}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {/* Template Stats */}
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3" />
                            <span>{template.usage_count || 0} uses</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{template.template_data?.phases?.length || 0} phases</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            <span>{template.template_data?.milestones?.length || 0} milestones</span>
                          </div>
                        </div>

                        {/* Template Preview */}
                        <div className="space-y-2">
                          <div className="text-sm">
                            <strong>Phases:</strong>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {(template.template_data?.phases || []).slice(0, 3).map((phase: string, index: number) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {phase}
                                </Badge>
                              ))}
                              {(template.template_data?.phases?.length || 0) > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{(template.template_data?.phases?.length || 0) - 3} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 pt-2">
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() => useTemplate(template)}
                          >
                            <Copy className="h-3 w-3 mr-1" />
                            Use Template
                          </Button>
                          <Button variant="outline" size="sm">
                            <Eye className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProjectTemplates;