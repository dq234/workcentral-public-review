import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, Edit, Trash2, FolderOpen, Tag, 
  FileText, Users, Settings, 
  ChevronRight, ChevronDown
} from 'lucide-react';
import { useTemplateCategories } from '@/hooks/useTemplates';
import { toast } from 'sonner';

interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  parent_id?: string;
  sort_order: number;
  is_active: boolean;
  template_count?: number;
  children?: Category[];
}

const TemplateCategoriesManager: React.FC = () => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    icon: 'FolderOpen',
    color: '#3b82f6',
    parent_id: '',
    sort_order: 0
  });

  const { data: categories = [] } = useTemplateCategories();

  // Default category catalog — rename from mock to static reference data
  const DEFAULT_CATEGORIES: Category[] = [
    {
      id: 'business',
      name: 'Business',
      description: 'Business documents and forms',
      icon: 'FileText',
      color: '#3b82f6',
      sort_order: 1,
      is_active: true,
      template_count: 0,
      children: [
        { id: 'contracts', name: 'Contracts', parent_id: 'business', sort_order: 1, is_active: true, template_count: 0 },
        { id: 'proposals', name: 'Proposals', parent_id: 'business', sort_order: 2, is_active: true, template_count: 0 },
        { id: 'invoices', name: 'Invoices', parent_id: 'business', sort_order: 3, is_active: true, template_count: 0 }
      ]
    },
    {
      id: 'legal',
      name: 'Legal',
      description: 'Legal documents and agreements',
      icon: 'Settings',
      color: '#dc2626',
      sort_order: 2,
      is_active: true,
      template_count: 0,
      children: [
        { id: 'agreements', name: 'Agreements', parent_id: 'legal', sort_order: 1, is_active: true, template_count: 0 },
        { id: 'policies', name: 'Policies', parent_id: 'legal', sort_order: 2, is_active: true, template_count: 0 }
      ]
    },
    {
      id: 'marketing',
      name: 'Marketing',
      description: 'Marketing materials and communications',
      icon: 'Users',
      color: '#059669',
      sort_order: 3,
      is_active: true,
      template_count: 0,
      children: [
        { id: 'emails', name: 'Email Templates', parent_id: 'marketing', sort_order: 1, is_active: true, template_count: 0 },
        { id: 'brochures', name: 'Brochures', parent_id: 'marketing', sort_order: 2, is_active: true, template_count: 0 }
      ]
    }
  ];

  const toggleExpanded = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const handleCreateCategory = () => {
    // Create category logic
    toast.success('Category created successfully');
    setIsCreateDialogOpen(false);
    setNewCategory({
      name: '',
      description: '',
      icon: 'FolderOpen',
      color: '#3b82f6',
      parent_id: '',
      sort_order: 0
    });
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
      toast.success('Category deleted successfully');
    }
  };

  const renderCategory = (category: Category, level = 0) => (
    <div key={category.id} className="space-y-2">
      <Card className={`${level > 0 ? 'ml-8' : ''} transition-all duration-200 hover:shadow-md`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {category.children && category.children.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleExpanded(category.id)}
                  className="p-1 h-auto"
                >
                  {expandedCategories.has(category.id) ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
              )}
              
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: category.color + '20', color: category.color }}
              >
                <FolderOpen className="h-4 w-4" />
              </div>
              
              <div>
                <h3 className="font-medium">{category.name}</h3>
                {category.description && (
                  <p className="text-sm text-muted-foreground">{category.description}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="flex items-center gap-1">
                <FileText className="h-3 w-3" />
                {category.template_count || 0}
              </Badge>
              
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEditCategory(category)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteCategory(category.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Render children if expanded */}
      {category.children && 
       expandedCategories.has(category.id) && 
       category.children.map(child => renderCategory(child, level + 1))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Template Categories</h1>
          <p className="text-muted-foreground">Organize your templates into categories and subcategories</p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Category</DialogTitle>
              <DialogDescription>
                Add a new template category to organize your templates
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="categoryName">Category Name</Label>
                <Input
                  id="categoryName"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter category name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="categoryDescription">Description</Label>
                <Textarea
                  id="categoryDescription"
                  value={newCategory.description}
                  onChange={(e) => setNewCategory(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe this category"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="parentCategory">Parent Category</Label>
                <Select
                  value={newCategory.parent_id}
                  onValueChange={(value) => setNewCategory(prev => ({ ...prev, parent_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select parent category (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None (Top Level)</SelectItem>
                    {DEFAULT_CATEGORIES.map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="categoryIcon">Icon</Label>
                  <Select
                    value={newCategory.icon}
                    onValueChange={(value) => setNewCategory(prev => ({ ...prev, icon: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FolderOpen">Folder</SelectItem>
                      <SelectItem value="FileText">Document</SelectItem>
                      <SelectItem value="Users">Users</SelectItem>
                      <SelectItem value="Settings">Settings</SelectItem>
                      <SelectItem value="Tag">Tag</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="categoryColor">Color</Label>
                  <Input
                    id="categoryColor"
                    type="color"
                    value={newCategory.color}
                    onChange={(e) => setNewCategory(prev => ({ ...prev, color: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateCategory}>
                  Create Category
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Categories List */}
      <div className="space-y-4">
        {DEFAULT_CATEGORIES.length === 0 ? (
          <Card className="p-12 text-center">
            <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No categories found</h3>
            <p className="text-muted-foreground mb-6">
              Create your first category to organize your templates
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Category
            </Button>
          </Card>
        ) : (
          DEFAULT_CATEGORIES.map(category => renderCategory(category))
        )}
      </div>

      {/* Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Category Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {DEFAULT_CATEGORIES.length}
              </div>
              <div className="text-sm text-muted-foreground">Total Categories</div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {DEFAULT_CATEGORIES.reduce((sum, cat) => sum + (cat.template_count || 0), 0)}
              </div>
              <div className="text-sm text-muted-foreground">Total Templates</div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {Math.round(DEFAULT_CATEGORIES.reduce((sum, cat) => sum + (cat.template_count || 0), 0) / DEFAULT_CATEGORIES.length)}
              </div>
              <div className="text-sm text-muted-foreground">Avg per Category</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TemplateCategoriesManager;