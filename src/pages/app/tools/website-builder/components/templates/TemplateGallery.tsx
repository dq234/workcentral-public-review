import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Search, 
  Crown, 
  Eye, 
  Download,
  Building2,
  User,
  ShoppingBag,
  FileText,
  Zap,
  Utensils,
  Briefcase
} from 'lucide-react';
import { toast } from 'sonner';
import { WebsiteTemplate, TEMPLATE_CATEGORIES } from '../../types/templates';
import { ENHANCED_TEMPLATES } from '../../data/templates';

interface TemplateGalleryProps {
  onSelectTemplate: (template: WebsiteTemplate) => void;
}

const TemplateGallery: React.FC<TemplateGalleryProps> = ({ onSelectTemplate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<WebsiteTemplate | null>(null);
  const [showPremiumOnly, setShowPremiumOnly] = useState(false);

  const getCategoryIcon = (iconName: string) => {
    const icons = {
      Building2,
      User,
      ShoppingBag,
      FileText,
      Zap,
      Utensils,
      Briefcase
    };
    const Icon = icons[iconName as keyof typeof icons] || Building2;
    return <Icon className="h-4 w-4" />;
  };

  const filteredTemplates = ENHANCED_TEMPLATES.filter(template => {
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesPremium = !showPremiumOnly || template.isPremium;
    
    return matchesCategory && matchesSearch && matchesPremium;
  });

  const handleUseTemplate = (template: WebsiteTemplate) => {
    if (template.isPremium) {
      // Here you could add premium check logic
      toast.info('This is a premium template. Upgrade your plan to use it.');
      return;
    }
    
    onSelectTemplate(template);
    toast.success(`Applied ${template.name} template`);
  };

  const handlePreview = (template: WebsiteTemplate) => {
    setPreviewTemplate(template);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Website Templates</h2>
          <p className="text-muted-foreground">
            Choose from our collection of professionally designed templates
          </p>
        </div>
        <Badge variant="secondary" className="gap-1">
          {filteredTemplates.length} templates
        </Badge>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Button
          variant={showPremiumOnly ? "default" : "outline"}
          onClick={() => setShowPremiumOnly(!showPremiumOnly)}
          className="gap-2"
        >
          <Crown className="h-4 w-4" />
          Premium Only
        </Button>
      </div>

      {/* Category Tabs */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="all">All</TabsTrigger>
          {TEMPLATE_CATEGORIES.map((category) => (
            <TabsTrigger key={category.id} value={category.id} className="gap-2">
              {getCategoryIcon(category.icon)}
              {category.name}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground mb-4">
                No templates found matching your criteria
              </div>
              <Button variant="outline" onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setShowPremiumOnly(false);
              }}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((template) => (
                <Card key={template.id} className="group hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <img 
                      src={template.thumbnail} 
                      alt={template.name}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                    {template.isPremium && (
                      <Badge className="absolute top-2 right-2 bg-amber-500 hover:bg-amber-600">
                        <Crown className="h-3 w-3 mr-1" />
                        Premium
                      </Badge>
                    )}
                    
                    {/* Overlay with actions */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-t-lg flex items-center justify-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handlePreview(template)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Preview
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleUseTemplate(template)}
                        disabled={template.isPremium}
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Use Template
                      </Button>
                    </div>
                  </div>
                  
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                  </CardHeader>
                  
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      {template.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-1 mb-3">
                      {template.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex gap-1">
                        <div 
                          className="w-4 h-4 rounded-full border"
                          style={{ backgroundColor: template.colors.primary }}
                        />
                        <div 
                          className="w-4 h-4 rounded-full border"
                          style={{ backgroundColor: template.colors.secondary }}
                        />
                        <div 
                          className="w-4 h-4 rounded-full border"
                          style={{ backgroundColor: template.colors.accent }}
                        />
                      </div>
                      
                      <Badge variant="secondary">
                        {template.category}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {previewTemplate?.name}
              {previewTemplate?.isPremium && (
                <Badge className="bg-amber-500">
                  <Crown className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>
          
          {previewTemplate && (
            <div className="space-y-4">
              <img 
                src={previewTemplate.preview} 
                alt={previewTemplate.name}
                className="w-full h-64 object-cover rounded-lg"
              />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Description</h4>
                  <p className="text-sm text-muted-foreground">
                    {previewTemplate.description}
                  </p>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2">Features</h4>
                  <div className="flex flex-wrap gap-1">
                    {previewTemplate.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={() => handleUseTemplate(previewTemplate)}
                  disabled={previewTemplate.isPremium}
                  className="flex-1"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Use This Template
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setPreviewTemplate(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TemplateGallery;