import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Play, Clock, Search, CheckCircle, Loader2, FileText, BookOpen } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const Resources: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedModule, setSelectedModule] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedResource, setSelectedResource] = useState<any>(null);

  const modules = [
    { id: 'all', name: 'All Modules' },
    { id: 'getting-started', name: 'Getting Started' },
    { id: 'workspace-management', name: 'Workspace Management' },
    { id: 'crm', name: 'CRM' },
    { id: 'hr', name: 'HR Management' },
    { id: 'finance', name: 'Finance' },
    { id: 'projects', name: 'Project Management' },
    { id: 'integrations', name: 'Integrations' },
  ];

  const resourceTypeIcons: Record<string, React.ReactNode> = {
    video: <Play className="h-5 w-5" />,
    document: <FileText className="h-5 w-5" />,
    guide: <BookOpen className="h-5 w-5" />,
    tutorial: <Play className="h-5 w-5" />,
  };

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ['support-resources', selectedModule, searchTerm],
    queryFn: async () => {
      let query = supabase
        .from('support_resources')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (selectedModule !== 'all') {
        query = query.eq('module', selectedModule);
      }

      if (searchTerm) {
        query = query.ilike('title', `%${searchTerm}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
  });

  const incrementViewMutation = useMutation({
    mutationFn: async (resourceId: string) => {
      const resource = resources.find(r => r.id === resourceId);
      if (!resource) return;
      
      const { error } = await supabase
        .from('support_resources')
        .update({ view_count: (resource.view_count || 0) + 1 })
        .eq('id', resourceId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['support-resources'] });
    },
  });

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return '--:--';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleResourceClick = (resource: any) => {
    setSelectedResource(resource);
    incrementViewMutation.mutate(resource.id);
  };

  if (selectedResource) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => setSelectedResource(null)}>← Back to Resources</Button>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">{selectedResource.title}</CardTitle>
                <CardDescription className="flex items-center space-x-4 mt-2">
                  <Badge variant="outline">{selectedResource.resource_type}</Badge>
                  <Badge variant="outline">{selectedResource.module}</Badge>
                  {selectedResource.duration_seconds && (
                    <span className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>{formatDuration(selectedResource.duration_seconds)}</span>
                    </span>
                  )}
                  <span className="text-sm text-muted-foreground">{selectedResource.view_count} views</span>
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {selectedResource.resource_type === 'video' && (
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center space-y-2">
                  <Play className="h-12 w-12 text-muted-foreground mx-auto" />
                  <p className="text-muted-foreground">Video Player</p>
                  {selectedResource.url && (
                    <Button onClick={() => window.open(selectedResource.url, '_blank')}>
                      <Play className="h-4 w-4 mr-2" />Watch Video
                    </Button>
                  )}
                </div>
              </div>
            )}
            <div>
              <h4 className="font-semibold mb-2">Description</h4>
              <p className="text-muted-foreground">{selectedResource.description || 'No description available.'}</p>
            </div>
            {selectedResource.tags?.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedResource.tags.map((tag: string, i: number) => (
                    <Badge key={i} variant="outline">{tag}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Resources & Tutorials</h2>
        <p className="text-muted-foreground">Learn how to use Workcentral with our comprehensive resources</p>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search resources..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
            </div>
            <Select value={selectedModule} onValueChange={setSelectedModule}>
              <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                {modules.map((mod) => (
                  <SelectItem key={mod.id} value={mod.id}>{mod.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : resources.length > 0 ? (
          resources.map((resource) => (
            <Card key={resource.id} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handleResourceClick(resource)}>
              <CardContent className="p-0">
                <div className="aspect-video bg-muted rounded-t-lg flex items-center justify-center relative">
                  {resourceTypeIcons[resource.resource_type] || <FileText className="h-12 w-12 text-muted-foreground" />}
                  {resource.duration_seconds && (
                    <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs">
                      {formatDuration(resource.duration_seconds)}
                    </div>
                  )}
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-semibold line-clamp-2">{resource.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{resource.description}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">{resource.module}</Badge>
                    <span className="text-xs text-muted-foreground">{resource.view_count} views</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full">
            <Card>
              <CardContent className="p-12 text-center space-y-4">
                <Play className="h-12 w-12 mx-auto text-muted-foreground" />
                <div>
                  <h3 className="font-semibold">No Resources Available</h3>
                  <p className="text-muted-foreground">Resources will be added soon. Check back later!</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default Resources;
