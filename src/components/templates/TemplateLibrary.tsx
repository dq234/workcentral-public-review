import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTemplates, useTemplateCategories, useToggleTemplateFavorite, useDuplicateTemplate, useTrackTemplateUsage, type DocumentTemplate } from '@/hooks/useTemplates';
import { TemplateCreationDialog } from './TemplateCreationDialog';
import { 
  Search, Filter, Star, Clock, Copy, Edit, Trash2, 
  Download, Share2, FolderOpen, Plus, Grid, List,
  Settings, BarChart3, Import, ArrowUpToLine, Eye
} from 'lucide-react';
import { format } from 'date-fns';

interface Template {
  id: string;
  name: string;
  category: string;
  preview: string;
  created: string;
  modified: string;
  author: string;
  version?: string;
  type: string;
  tags: string[];
}

export const TemplateLibrary: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('updated_at');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState('templates');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Hooks
  const { data: templates = [], isLoading } = useTemplates({
    search: searchTerm,
    category: selectedCategory,
    sort_by: sortBy as any,
    sort_order: 'desc'
  });
  const { data: categories = [] } = useTemplateCategories();
  const toggleFavorite = useToggleTemplateFavorite();
  const duplicateTemplate = useDuplicateTemplate();
  const trackUsage = useTrackTemplateUsage();

  const handleStarToggle = (templateId: string) => {
    toggleFavorite.mutate(templateId);
  };

  const handleDuplicate = (template: DocumentTemplate) => {
    duplicateTemplate.mutate(template);
  };

  const handlePreview = (template: DocumentTemplate) => {
    trackUsage.mutate({ templateId: template.id, actionType: 'view' });
  };

  const handleDownload = (template: DocumentTemplate) => {
    trackUsage.mutate({ templateId: template.id, actionType: 'download' });
  };

  // Convert DocumentTemplate to Template for compatibility
  const convertToTemplate = (doc: DocumentTemplate): Template => ({
    id: doc.id,
    name: doc.title,
    category: doc.category,
    preview: '/placeholder.svg',
    created: doc.created_at || '',
    modified: doc.updated_at || doc.created_at || '',
    author: doc.created_by_name || 'Unknown',
    version: '1.0.0',
    type: 'document',
    tags: []
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading templates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="updated_at">Last Modified</SelectItem>
              <SelectItem value="created_at">Date Created</SelectItem>
              <SelectItem value="title">Name</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Template
          </Button>
          
          <div className="flex border rounded-lg">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Templates Grid/List */}
      <div className="flex-1">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="templates">Templates ({templates.length})</TabsTrigger>
            <TabsTrigger value="favorites">Favorites</TabsTrigger>
            <TabsTrigger value="recent">Recent</TabsTrigger>
          </TabsList>

          <TabsContent value="templates" className="space-y-4">
            {templates.length === 0 ? (
              <Card className="p-12 text-center">
                <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No templates found</h3>
                <p className="text-muted-foreground mb-6">
                  {searchTerm || selectedCategory !== 'all' 
                    ? 'Try adjusting your search criteria' 
                    : 'Create your first template to get started'}
                </p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </Card>
            ) : (
              <div className={viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
                : "space-y-4"
              }>
                {templates.map((template) => {
                  const convertedTemplate = convertToTemplate(template);
                  
                  return viewMode === 'grid' ? (
                    <Card key={template.id} className="group hover:shadow-lg transition-all duration-200 cursor-pointer">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-base truncate">{template.title}</CardTitle>
                            <p className="text-sm text-muted-foreground">{template.category}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStarToggle(template.id);
                            }}
                          >
                            <Star className={`h-4 w-4 ${template.is_favorited ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                          </Button>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="pt-0">
                        <div className="space-y-3">
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {template.description || 'No description available'}
                          </p>
                          
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {format(new Date(template.updated_at || template.created_at || ''), 'MMM d, yyyy')}
                          </div>
                          
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button size="sm" variant="outline" onClick={() => handlePreview(template)}>
                              <Eye className="h-3 w-3 mr-1" />
                              Preview
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDuplicate(template)}>
                              <Copy className="h-3 w-3 mr-1" />
                              Duplicate
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDownload(template)}>
                              <Download className="h-3 w-3 mr-1" />
                              Download
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card key={template.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 flex-1">
                          <div className="flex-1">
                            <h3 className="font-medium">{template.title}</h3>
                            <p className="text-sm text-muted-foreground">{template.description}</p>
                          </div>
                          <Badge variant="secondary">{template.category}</Badge>
                          <div className="text-sm text-muted-foreground">
                            {format(new Date(template.updated_at || template.created_at || ''), 'MMM d, yyyy')}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="ghost" onClick={() => handleStarToggle(template.id)}>
                            <Star className={`h-4 w-4 ${template.is_favorited ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handlePreview(template)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleDuplicate(template)}>
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleDownload(template)}>
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="favorites" className="space-y-4">
            <Card className="p-12 text-center">
              <Star className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No favorites yet</h3>
              <p className="text-muted-foreground">
                Star templates to add them to your favorites list
              </p>
            </Card>
          </TabsContent>

          <TabsContent value="recent" className="space-y-4">
            <Card className="p-12 text-center">
              <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No recent activity</h3>
              <p className="text-muted-foreground">
                Templates you view or edit will appear here
              </p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Template Dialog */}
      <TemplateCreationDialog 
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
      />
    </div>
  );
};